import { io } from 'socket.io-client';
import ApiService from './api';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(userId) {
    if (this.socket && this.isConnected) {
      return;
    }

    this.socket = io('http://10.155.134.84:3000', {
      transports: ['websocket'],
      timeout: 20000,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.isConnected = true;
      
      // Join user's room
      if (userId) {
        this.socket.emit('join', userId);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnected = false;
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Message events
  sendMessage(data) {
    if (this.socket && this.isConnected) {
      this.socket.emit('sendMessage', data);
    }
  }

  onNewMessage(callback) {
    if (this.socket) {
      this.socket.on('newMessage', callback);
    }
  }

  offNewMessage() {
    if (this.socket) {
      this.socket.off('newMessage');
    }
  }

  // Location events
  updateLocation(data) {
    if (this.socket && this.isConnected) {
      this.socket.emit('updateLocation', data);
    }
  }

  onLocationUpdate(callback) {
    if (this.socket) {
      this.socket.on('locationUpdate', callback);
    }
  }

  offLocationUpdate() {
    if (this.socket) {
      this.socket.off('locationUpdate');
    }
  }

  // Request events
  updateRequestStatus(data) {
    if (this.socket && this.isConnected) {
      this.socket.emit('requestUpdate', data);
    }
  }

  onRequestStatusUpdate(callback) {
    if (this.socket) {
      this.socket.on('requestStatusUpdate', callback);
    }
  }

  offRequestStatusUpdate() {
    if (this.socket) {
      this.socket.off('requestStatusUpdate');
    }
  }

  // General event listeners
  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      if (callback) {
        this.socket.off(event, callback);
      } else {
        this.socket.off(event);
      }
    }
  }

  emit(event, data) {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    }
  }
}

export default new SocketService();