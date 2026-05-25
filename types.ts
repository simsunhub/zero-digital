import React from 'react';

export interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  client?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  price?: string;
  timeline?: string;
}

export interface TeamRole {
  title: string;
  roles: string[];
}

export interface ProcessStep {
  id: string;
  title: string;
  number: string;
}

export interface AIProjectBrief {
  summary: string;
  technologies: string[];
  estimatedTimeline: string;
  keyFeatures: string[];
}

export interface Review {
  id: string;
  author: string;
  role: string;
  text: string;
  rating: number;
}