import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

interface ChatRoom {
  id: string;
  requestTitle: string;
  otherUser: {
    name: string;
    age: number;
    gender: string;
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isActive: boolean;
}

interface Message {
  id: string;
  text: string;
  timestamp: string;
  isFromUser: boolean;
  type: 'text' | 'image' | 'location' | 'voice';
}

export default function ChatScreen() {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([
    {
      id: '1',
      requestTitle: 'Need help with flat tire',
      otherUser: { name: 'Sarah', age: 28, gender: 'Female' },
      lastMessage: 'I can help you! Where are you exactly?',
      lastMessageTime: '2 min ago',
      unreadCount: 2,
      isActive: true,
    },
    {
      id: '2',
      requestTitle: 'Looking for workout partner',
      otherUser: { name: 'Mike', age: 24, gender: 'Male' },
      lastMessage: 'Great! Let\'s meet at the park entrance',
      lastMessageTime: '15 min ago',
      unreadCount: 0,
      isActive: true,
    },
    {
      id: '3',
      requestTitle: 'Car broke down, need a ride',
      otherUser: { name: 'Jessica', age: 32, gender: 'Female' },
      lastMessage: 'Thanks for your help! Completed.',
      lastMessageTime: '2 hours ago',
      unreadCount: 0,
      isActive: false,
    },
  ]);

  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I saw your request for help with the flat tire.',
      timestamp: '10:30 AM',
      isFromUser: false,
      type: 'text',
    },
    {
      id: '2',
      text: 'Yes! I really need help. Thank you so much!',
      timestamp: '10:31 AM',
      isFromUser: true,
      type: 'text',
    },
    {
      id: '3',
      text: 'I can help you! Where are you exactly?',
      timestamp: '10:32 AM',
      isFromUser: false,
      type: 'text',
    },
    {
      id: '4',
      text: 'I\'m sharing my live location with you',
      timestamp: '10:33 AM',
      isFromUser: true,
      type: 'location',
    },
  ]);

  const [newMessage, setNewMessage] = useState('');

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message: Message = {
        id: Date.now().toString(),
        text: newMessage.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isFromUser: true,
        type: 'text',
      };
      setMessages(prev => [...prev, message]);
      setNewMessage('');
    }
  };

  const shareLocation = () => {
    Alert.alert(
      'Share Location',
      'Are you sure you want to share your live location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Share',
          onPress: () => {
            const locationMessage: Message = {
              id: Date.now().toString(),
              text: 'Live location shared',
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isFromUser: true,
              type: 'location',
            };
            setMessages(prev => [...prev, locationMessage]);
          },
        },
      ]
    );
  };

  const renderChatList = () => (
    <ScrollView style={styles.chatList} showsVerticalScrollIndicator={false}>
      {chatRooms.map((chat) => (
        <TouchableOpacity
          key={chat.id}
          style={[styles.chatItem, !chat.isActive && styles.inactiveChatItem]}
          onPress={() => setSelectedChat(chat.id)}
        >
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{chat.otherUser.name.charAt(0)}</Text>
            </View>
            {chat.isActive && <View style={styles.onlineIndicator} />}
          </View>

          <View style={styles.chatDetails}>
            <View style={styles.chatHeader}>
              <Text style={styles.chatName}>{chat.otherUser.name}</Text>
              <Text style={styles.chatTime}>{chat.lastMessageTime}</Text>
            </View>
            <Text style={styles.requestTitle}>{chat.requestTitle}</Text>
            <Text style={styles.lastMessage} numberOfLines={1}>
              {chat.lastMessage}
            </Text>
          </View>

          {chat.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>{chat.unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderMessage = (message: Message) => (
    <View
      key={message.id}
      style={[
        styles.messageContainer,
        message.isFromUser ? styles.userMessage : styles.otherMessage,
      ]}
    >
      {message.type === 'location' ? (
        <TouchableOpacity style={styles.locationMessage}>
          <Ionicons name="location" size={20} color="#007AFF" />
          <Text style={styles.locationText}>Live location shared</Text>
          <Ionicons name="chevron-forward" size={16} color="#007AFF" />
        </TouchableOpacity>
      ) : (
        <Text style={[
          styles.messageText,
          message.isFromUser ? styles.userMessageText : styles.otherMessageText,
        ]}>
          {message.text}
        </Text>
      )}
      <Text style={styles.messageTime}>{message.timestamp}</Text>
    </View>
  );

  const renderChatView = () => {
    const currentChat = chatRooms.find(chat => chat.id === selectedChat);
    if (!currentChat) return null;

    return (
      <View style={styles.chatView}>
        {/* Chat Header */}
        <View style={styles.chatViewHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedChat(null)}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.chatViewHeaderInfo}>
            <Text style={styles.chatViewName}>{currentChat.otherUser.name}</Text>
            <Text style={styles.chatViewStatus}>
              {currentChat.isActive ? 'Active now' : 'Last seen 2 hours ago'}
            </Text>
          </View>
          <TouchableOpacity style={styles.locationButton} onPress={shareLocation}>
            <Ionicons name="location" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView style={styles.messagesContainer} showsVerticalScrollIndicator={false}>
          {messages.map(renderMessage)}
        </ScrollView>

        {/* Message Input */}
        <View style={styles.messageInputContainer}>
          <TextInput
            style={styles.messageInput}
            placeholder="Type a message..."
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
          />
          <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
            <Ionicons name="send" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {selectedChat ? (
        <>
          <LinearGradient
            colors={['#FF6B6B', '#4ECDC4']}
            style={styles.chatViewHeaderGradient}
          >
            {renderChatView()}
          </LinearGradient>
        </>
      ) : (
        <>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.header}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Chats</Text>
              <Text style={styles.headerSubtitle}>
                {chatRooms.filter(chat => chat.isActive).length} active conversations
              </Text>
            </View>
          </LinearGradient>
          {renderChatList()}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  chatList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  chatItem: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inactiveChatItem: {
    opacity: 0.7,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#667eea',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#34C759',
    borderWidth: 2,
    borderColor: 'white',
  },
  chatDetails: {
    flex: 1,
    marginLeft: 16,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  chatTime: {
    fontSize: 12,
    color: '#8E8E93',
  },
  requestTitle: {
    fontSize: 12,
    color: '#667eea',
    fontWeight: '600',
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 14,
    color: '#3C3C43',
  },
  unreadBadge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chatView: {
    flex: 1,
  },
  chatViewHeaderGradient: {
    paddingTop: 50,
    flex: 1,
  },
  chatViewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  chatViewHeaderInfo: {
    flex: 1,
    marginLeft: 12,
  },
  chatViewName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  chatViewStatus: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  locationButton: {
    padding: 8,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  otherMessage: {
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userMessageText: {
    backgroundColor: '#667eea',
    color: 'white',
  },
  otherMessageText: {
    backgroundColor: 'white',
    color: '#1C1C1E',
  },
  locationMessage: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  locationText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    flex: 1,
    marginLeft: 8,
  },
  messageTime: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
    textAlign: 'center',
  },
  messageInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  messageInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#667eea',
    borderRadius: 24,
    padding: 12,
    marginLeft: 12,
  },
});