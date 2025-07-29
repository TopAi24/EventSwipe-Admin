export interface Event {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string | null;
  event_date: string | null;
  price: number | null;
  image_url: string | null;
  created_at: string;
  location: string | null;
  event_end_time: string | null;
  is_liked: boolean;
  is_saved: boolean;
  event_start_time: string | null;
  event_host: string | null;
  event_status: string;
  image_urls: string[] | null;
}

export interface UserProfile {
  id: string;
  user_id: string;
  photo_url: string | null;
  bio: string | null;
  city: string | null;
  interests: string[] | null;
  created_at: string;
  name: string | null;
  email: string | null;
  is_new: boolean;
  location: string | null;
}

export interface EventReview {
  id: string;
  event_id: string;
  user_id: string;
  user_name: string;
  user_profile_image_url: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
  events?: {
    title: string;
  };
}

export interface EventComment {
  id: string;
  event_id: string;
  user_id: string;
  user_name: string;
  user_profile_image_url: string | null;
  comment: string;
  created_at: string;
  likes_count: number;
  dislikes_count: number;
  events?: {
    title: string;
  };
}

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  created_at: string;
}

export interface Payment {
  id: number;
  payment_id: string;
  order_id: string | null;
  amount: number | null;
  currency: string | null;
  email: string | null;
  contact: string | null;
  status: string | null;
  created_at: string;
  payment_method: string | null;
}