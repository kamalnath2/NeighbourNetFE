import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

interface Request {
  id: string;
  title: string;
  description: string;
  type: 'emergency' | 'help' | 'social';
  distance: number;
  timeAgo: string;
  userAge: number;
  userGender: 'male' | 'female' | 'other';
  acceptedBy: number;
  maxAcceptors: number;
  status: 'active' | 'accepted' | 'completed';
}

export default function HomeScreen() {
  const [requests, setRequests] = useState<Request[]>([
    {
      id: '1',
      title: 'Need help with flat tire',
      description: 'My car has a flat tire and I need assistance. I have the spare but could use help changing it.',
      type: 'help',
      distance: 0.3,
      timeAgo: '5 min ago',
      userAge: 28,
      userGender: 'female',
      acceptedBy: 0,
      maxAcceptors: 2,
      status: 'active',
    },
    {
      id: '2',
      title: 'Medical Emergency',
      description: 'Need immediate assistance - someone collapsed at the park',
      type: 'emergency',
      distance: 0.8,
      timeAgo: '2 min ago',
      userAge: 35,
      userGender: 'male',
      acceptedBy: 1,
      maxAcceptors: 3,
      status: 'accepted',
    },
    {
      id: '3',
      title: 'Looking for workout partner',
      description: 'Anyone want to join me for a morning run? Meeting at Central Park entrance.',
      type: 'social',
      distance: 1.2,
      timeAgo: '15 min ago',
      userAge: 24,
      userGender: 'male',
      acceptedBy: 2,
      maxAcceptors: 4,
      status: 'active',
    },
  ]);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    getLocationAsync();
  }, []);

  const getLocationAsync = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is required to find nearby requests');
      return;
    }

    const location = await Location.getCurrentPositionAsync({});
    setLocation(location);
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  }, []);

  const handleAcceptRequest = (requestId: string) => {
    Alert.alert(
      'Accept Request',
      'Are you sure you want to accept this request? You will share your location with the requester.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            setRequests(prev =>
              prev.map(req =>
                req.id === requestId
                  ? { ...req, acceptedBy: req.acceptedBy + 1, status: 'accepted' as const }
                  : req
              )
            );
            Alert.alert('Success', 'You have accepted the request. Opening chat...');
          },
        },
      ]
    );
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'emergency':
        return '#FF3B30';
      case 'help':
        return '#FF9500';
      case 'social':
        return '#34C759';
      default:
        return '#007AFF';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'emergency':
        return 'warning';
      case 'help':
        return 'hand-left';
      case 'social':
        return 'people';
      default:
        return 'help-circle';
    }
  };

  const renderRequestCard = (request: Request) => (
    <View key={request.id} style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <View style={styles.requestTypeContainer}>
          <Ionicons
            name={getTypeIcon(request.type) as any}
            size={20}
            color={getTypeColor(request.type)}
          />
          <Text style={[styles.requestType, { color: getTypeColor(request.type) }]}>
            {request.type.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.timeAgo}>{request.timeAgo}</Text>
      </View>

      <Text style={styles.requestTitle}>{request.title}</Text>
      <Text style={styles.requestDescription}>{request.description}</Text>

      <View style={styles.requestDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="location" size={16} color="#8E8E93" />
          <Text style={styles.detailText}>{request.distance} km away</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="person" size={16} color="#8E8E93" />
          <Text style={styles.detailText}>
            {request.userAge}y, {request.userGender}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="people" size={16} color="#8E8E93" />
          <Text style={styles.detailText}>
            {request.acceptedBy}/{request.maxAcceptors} accepted
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.acceptButton,
          request.status === 'accepted' && styles.acceptedButton,
        ]}
        onPress={() => handleAcceptRequest(request.id)}
        disabled={request.status === 'accepted'}
      >
        <Text style={styles.acceptButtonText}>
          {request.status === 'accepted' ? 'ACCEPTED' : 'ACCEPT REQUEST'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#FF6B6B', '#4ECDC4']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Nearby Requests</Text>
          <Text style={styles.headerSubtitle}>
            {location ? 'Location enabled' : 'Enable location for nearby requests'}
          </Text>
        </View>
        <TouchableOpacity style={styles.locationButton} onPress={getLocationAsync}>
          <Ionicons name="location" size={24} color="white" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.requestsList}>
          {requests.map(renderRequestCard)}
        </View>

        <View style={styles.emptyState}>
          <Ionicons name="search" size={48} color="#C7C7CC" />
          <Text style={styles.emptyStateText}>Pull to refresh for new requests</Text>
        </View>
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  locationButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 25,
    padding: 10,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  requestsList: {
    paddingTop: 20,
  },
  requestCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  requestTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requestType: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  timeAgo: {
    fontSize: 12,
    color: '#8E8E93',
  },
  requestTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  requestDescription: {
    fontSize: 14,
    color: '#3C3C43',
    lineHeight: 20,
    marginBottom: 16,
  },
  requestDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
  },
  acceptButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  acceptedButton: {
    backgroundColor: '#34C759',
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#C7C7CC',
    marginTop: 12,
  },
});