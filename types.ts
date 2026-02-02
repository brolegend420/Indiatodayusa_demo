
export interface OrderItem {
  item_name: string;
  quantity: number;
  unit_price: number;
  veg_or_nonveg?: 'Veg' | 'Non-Veg';
}

export interface CakeOrder {
  customer_name: string;
  customer_phone: string;
  cake_flavor: string;
  cake_size: string;
  pickup_date: string;
  pickup_time: string;
  occasion: string;
  dietary_restrictions: string;
  custom_message: string;
  design_notes: string;
  total_price: number;
}

export interface DessertOrder {
  customer_name: string;
  customer_phone: string;
  items: OrderItem[];
  pickup_date: string;
  pickup_time: string;
  occasion: string;
  total_price: number;
  special_instructions: string;
}

export interface SnackOrder {
  customer_name: string;
  customer_phone: string;
  items: OrderItem[];
  pickup_date: string;
  pickup_time: string;
  event_type: string;
  guest_count?: number;
  total_price: number;
  special_instructions: string;
}

export type MessageType = 'user' | 'ai' | 'system';

export interface ChatMessage {
  type: MessageType;
  text: string;
  timestamp: Date;
}
