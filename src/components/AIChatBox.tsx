import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/Colors';
import ApiService from '../services/apiService';
import { useLocalizedString } from '../utils/languageUtils';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

interface Modification {
  startDate?: string;
  endDate?: string;
  instruction?: string;
  date?: string;
  action?: string;
  new_workout?: {
    title: string;
    program: string;
    pacerange: string | null;
  };
}

interface AIResponse {
  intent: string;
  status: 'INCOMPLETE' | 'COMPLETE';
  clarification_question: string;
  modifications: Modification[] | null;
}

interface AIModifyResponse {
  startDate?: string;
  endDate?: string;
  trainingPlan?: any[];
}

interface AIChatBoxProps {
  isVisible: boolean;
  onClose: () => void;
  trainingPlan?: any[];
  onShowAIResult?: (trainingPlan: any[], modifyData: any) => void;
}

const AIChatBox: React.FC<AIChatBoxProps> = ({ isVisible, onClose, trainingPlan, onShowAIResult }) => {
  const { getLocalizedString } = useLocalizedString();
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Calculate date 3 days from now for the template
  const today = new Date();
  const threeDaysFromNow = new Date(today);
  threeDaysFromNow.setDate(today.getDate() + 3);
  const formattedDate = threeDaysFromNow.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).replace(/\//g, '-');

  const templates = [
    `${getLocalizedString('template_10km_race')} ${formattedDate}, ${getLocalizedString('template_adjust_schedule')}`,
    getLocalizedString('template_injury_adjustment'),
    getLocalizedString('template_hr_tips')
  ];

  // Scroll to bottom of chat when new messages are added
  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [chatHistory, aiResponse]);

  // Helper function to parse and render text with bold formatting
  const renderFormattedText = (text: string, style: any) => {
    // Split text by ** markers
    const parts = text.split('**');
    return parts.map((part, index) => {
      // Every odd index (1, 3, 5, ...) is a bold part
      if (index % 2 === 1 && index > 0) {
        return (
          <Text key={index} style={[style, { fontWeight: 'bold' }]}>
            {part}
          </Text>
        );
      }
      return (
        <Text key={index} style={style}>
          {part}
        </Text>
      );
    });
  };

  // Find main goal from training plan
  const getMainGoal = () => {
    if (!trainingPlan || trainingPlan.length === 0) return null;
    
    // Look for runs containing 'race' in title
    const raceRun = trainingPlan.find(run => 
      run.title && run.title.toLowerCase().includes('race')
    );
    
    if (raceRun) {
      return `${raceRun.program} pacerange ${raceRun.paceRange}`;
    }
    
    return null;
  };

  const handleTemplateClick = (template: string) => {
    setMessage(template);
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    
    // Add user message to chat history
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: message,
      timestamp: new Date()
    };
    
    setChatHistory(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    // Clear input
    const userMessageText = message;
    setMessage('');
    
    try {
      // Format chat history for API
      const formattedChatHistory = chatHistory.map(msg => 
        `${msg.sender}: ${msg.text}`
      ).join(', ');
      
      const requestBody = {
        maingoal: getMainGoal(),
        chathistory: formattedChatHistory || null,
        usermessage: userMessageText
      };
      
      // API call to AI chat endpoint
      const response = await ApiService.sendAIChatMessage(requestBody);
      
      if (response.success && response.data) {
        const data: AIResponse = response.data;
        setAiResponse(data);
        
        // Add AI response to chat history
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          sender: 'ai',
          text: data.clarification_question,
          timestamp: new Date()
        };
        
        setChatHistory(prev => [...prev, aiMessage]);
      } else {
        throw new Error(response.error || 'Failed to get response from AI');
      }
    } catch (error) {
      console.error('Error sending message to AI:', error);
      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'ai',
        text: getLocalizedString('error_contacting_ai'),
        timestamp: new Date()
      };
      
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!aiResponse?.modifications) return;
    
    setIsApproving(true);
    
    try {
      // Prepare training plan data with only required fields
      const filteredTrainingPlan = trainingPlan?.map((run: any) => ({
        date: run.date,
        title: run.title,
        program: run.program,
        pacerange: run.pacerange,
        periodization: run.periodization
      })) || [];
      
      const modifyData = {
        trainingplan: filteredTrainingPlan,
        modification: aiResponse.modifications
      };
      
      // Send approval to backend with proper format
      // Note: This is a placeholder - you'll need to implement the actual API call
      // For now, we'll simulate a response
      setTimeout(() => {
        // Simulate successful approval
        if (onShowAIResult) {
          onShowAIResult(filteredTrainingPlan, {
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            originalTrainingPlan: filteredTrainingPlan,
            modifications: aiResponse.modifications
          });
          onClose();
        }
        setIsApproving(false);
      }, 1000);
      
      /*
      const API_URL = ''; // You'll need to define this
      const response = await fetch(`${API_URL}/api/ai/modify`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(modifyData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to approve modifications');
      }
      
      const result: AIModifyResponse = await response.json();
      
      // Pass the result to the parent component to handle
      if (result.trainingPlan && onShowAIResult) {
        // Pass the result to the parent component along with the date range for deletion
        onShowAIResult(result.trainingPlan, {
          startDate: result.startDate,
          endDate: result.endDate,
          originalTrainingPlan: filteredTrainingPlan,
          modifications: aiResponse.modifications
        });
        // Close this modal
        onClose();
      }
      */
    } catch (error) {
      console.error('Error approving modifications:', error);
      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'ai',
        text: getLocalizedString('error_approving_changes'),
        timestamp: new Date()
      };
      
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsApproving(false);
    }
  };

  const handleCancel = () => {
    // Handle cancellation of modifications
    setAiResponse(null);
  };

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{getLocalizedString('ask_ai_for_adjustments_title')}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#06B6D4" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {/* Templates section - only shown when no chat history */}
            {chatHistory.length === 0 && (
              <View style={styles.templatesContainer}>
                <View style={styles.aiIconContainer}>
                  <Ionicons name="sparkles" size={48} color="#06B6D4" />
                  <Text style={styles.aiPromptText}>
                    {getLocalizedString('ai_prompt_text')}
                  </Text>
                </View>

                <View style={styles.templatesList}>
                  {templates.map((template, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.templateItem}
                      onPress={() => handleTemplateClick(template)}
                    >
                      <Text style={styles.templateText}>{template}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Chat history section */}
            {chatHistory.length > 0 && (
              <View style={styles.chatContainer}>
                <ScrollView 
                  ref={scrollViewRef}
                  style={styles.chatHistory}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: Spacing.lg }}
                >
                  {chatHistory.map((msg) => (
                    <View 
                      key={msg.id} 
                      style={[
                        styles.messageContainer, 
                        msg.sender === 'user' ? styles.userMessageContainer : styles.aiMessageContainer
                      ]}
                    >
                      <View 
                        style={[
                          styles.messageBubble,
                          msg.sender === 'user' 
                            ? styles.userMessageBubble 
                            : styles.aiMessageBubble
                        ]}
                      >
                        {renderFormattedText(msg.text, [
                          styles.messageText,
                          msg.sender === 'user' ? styles.userMessageText : styles.aiMessageText
                        ])}
                      </View>
                    </View>
                  ))}
                  
                  {isLoading && (
                    <View style={[styles.messageContainer, styles.aiMessageContainer]}>
                      <View style={[styles.messageBubble, styles.aiMessageBubble]}>
                        <ActivityIndicator size="small" color={Colors.primary} />
                      </View>
                    </View>
                  )}
                </ScrollView>

                {/* Modification card - shown when AI response has modifications and status is COMPLETE */}
                {aiResponse?.modifications && aiResponse.modifications.length > 0 && aiResponse.status === 'COMPLETE' && (
                  <View style={styles.modificationCard}>
                    <Text style={styles.modificationTitle}>{getLocalizedString('schedule_changes_title')}</Text>
                    <View style={styles.modificationList}>
                      {aiResponse.modifications.map((mod, index) => (
                        <View key={index} style={styles.modificationItem}>
                          {mod.instruction ? (
                            <Text style={styles.modificationText}>
                              {mod.instruction} ({mod.startDate} {getLocalizedString('template_adjust_schedule')} {mod.endDate})
                            </Text>
                          ) : mod.new_workout ? (
                            <Text style={styles.modificationText}>
                              {getLocalizedString('replacing_workout')} {mod.date} {getLocalizedString('become')} {mod.new_workout.title} {mod.new_workout.program} {mod.new_workout.pacerange ? `(pace ${mod.new_workout.pacerange})` : ''}
                            </Text>
                          ) : (
                            <Text style={styles.modificationText}>{getLocalizedString('schedule_changes')}</Text>
                          )}
                        </View>
                      ))}
                    </View>
                    <View style={styles.modificationButtons}>
                      <TouchableOpacity
                        onPress={handleCancel}
                        style={[styles.modificationButton, styles.cancelButton]}
                        disabled={isApproving}
                      >
                        <Text style={styles.cancelButtonText}>{getLocalizedString('cancel_button')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleApprove}
                        disabled={isApproving}
                        style={[
                          styles.modificationButton, 
                          styles.approveButton,
                          isApproving && styles.approveButtonDisabled
                        ]}
                      >
                        {isApproving ? (
                          <View style={styles.approveButtonContent}>
                            <ActivityIndicator size="small" color="#FFFFFF" />
                            <Text style={styles.approveButtonText}>{getLocalizedString('processing_text')}</Text>
                          </View>
                        ) : (
                          <Text style={styles.approveButtonText}>{getLocalizedString('approve_button')}</Text>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Chat Input */}
          <View style={styles.inputContainer}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder={getLocalizedString('type_your_message_placeholder')}
              multiline={true}
              numberOfLines={2}
              style={styles.textInput}
              editable={!isLoading}
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!message.trim() || isLoading}
              style={[
                styles.sendButton,
                message.trim() && !isLoading
                  ? styles.sendButtonActive
                  : styles.sendButtonInactive
              ]}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="send" size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#e0f7fa',
    borderRadius: BorderRadius.xl,
    width: '90%',
    maxWidth: 500,
    height: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#80deea',
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: '#006064',
  },
  closeButton: {
    padding: Spacing.sm,
  },
  content: {
    flex: 1,
    flexDirection: 'column',
  },
  templatesContainer: {
    flex: 1,
    padding: Spacing.lg,
  },
  aiIconContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  aiPromptText: {
    textAlign: 'center',
    color: '#006064',
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  templatesList: {
    gap: Spacing.sm,
  },
  templateItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#80deea',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  templateText: {
    fontSize: FontSizes.sm,
    color: '#006064',
  },
  chatContainer: {
    flex: 1,
  },
  chatHistory: {
    flex: 1,
    padding: Spacing.lg,
  },
  messageContainer: {
    marginBottom: Spacing.md,
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  aiMessageContainer: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  userMessageBubble: {
    backgroundColor: '#06B6D4', // cyan-800
    borderBottomRightRadius: 0,
  },
  aiMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#80deea',
    borderBottomLeftRadius: 0,
  },
  messageText: {
    fontSize: FontSizes.md,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  aiMessageText: {
    color: '#000000', // black
  },
  modificationCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#4dd0e1',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    margin: Spacing.lg,
    marginTop: 0,
  },
  modificationTitle: {
    fontSize: FontSizes.md,
    fontWeight: 'bold',
    color: '#006064',
    marginBottom: Spacing.sm,
  },
  modificationList: {
    marginBottom: Spacing.md,
  },
  modificationItem: {
    marginBottom: Spacing.xs,
  },
  modificationText: {
    fontSize: FontSizes.sm,
    color: '#006064',
  },
  modificationButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  modificationButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#e0e0e0',
  },
  cancelButtonText: {
    color: '#000000',
    fontWeight: '600',
  },
  approveButton: {
    backgroundColor: Colors.primary,
  },
  approveButtonDisabled: {
    backgroundColor: '#ffb74d',
  },
  approveButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  approveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#80deea',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#4dd0e1',
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    maxHeight: 100,
    backgroundColor: '#FFFFFF',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: '#06B6D4',
  },
  sendButtonInactive: {
    backgroundColor: '#80deea',
  },
});

export default AIChatBox;
