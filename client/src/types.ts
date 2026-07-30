import { ReactNode } from "react";

export interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  active?: boolean;
}

export interface Metric {
  label: string;
  value: string;
  trend: number; // percentage
  trendLabel?: string;
  icon?: ReactNode;
}

export interface UserProfile {
  name: string;
  role: string;
  avatarUrl: string;
}

export interface RoadmapDay {
  day: number;
  title: string;
  status: 'locked' | 'active' | 'completed';
  video: boolean;
  notes?: string;
}

export interface ChecklistItem {
  label: string;
  done: boolean;
  date?: string;
}

export interface Invoice {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: 'paid' | 'pending' | 'upcoming';
}

export interface Client {
  id: number;
  name: string;
  contact: string;
  plan: string;
  status: 'active' | 'inactive';
  revenue: string;
}

export interface Project {
  id: number;
  name: string;
  client: string;
  progress: number;
  deadline: string;
  budget: string;
}

export interface DailyUpdate {
  day: number;
  title: string;
  status: 'completed' | 'active' | 'locked';
  notes: string;
}

export interface ServiceRequest {
  id: number;
  type: string;
  client: string;
  date: string;
  status: 'pending' | 'completed' | 'rejected';
  description: string;
}

export interface PendingUser {
  id: number;
  name: string;
  email: string;
  company: string;
  date: string;
}
