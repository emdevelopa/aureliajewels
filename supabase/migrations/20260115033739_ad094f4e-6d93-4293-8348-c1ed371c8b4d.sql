-- Create applications table for storing form submissions
CREATE TABLE public.applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Influencer Information
  full_name TEXT NOT NULL,
  stage_name TEXT,
  instagram TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  street_address TEXT NOT NULL,
  city_country TEXT NOT NULL,
  bank_name TEXT,
  check_name TEXT,
  ssn TEXT NOT NULL,
  
  -- Partnership Preferences
  salary_allowance TEXT[],
  collaboration_type TEXT[],
  compensation_type TEXT[],
  
  -- Content Rights
  content_rights_agreed BOOLEAN NOT NULL DEFAULT false,
  
  -- Signature
  signature_data TEXT,
  signature_date DATE NOT NULL,
  confirm_accuracy BOOLEAN NOT NULL DEFAULT false,
  
  -- File references (URLs to storage)
  id_front_url TEXT,
  id_back_url TEXT
);

-- Enable RLS
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Public insert policy (anyone can submit an application)
CREATE POLICY "Anyone can submit applications"
ON public.applications
FOR INSERT
WITH CHECK (true);

-- Create storage bucket for application documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('application-documents', 'application-documents', false);

-- Storage policies for application documents
CREATE POLICY "Anyone can upload application documents"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'application-documents');

CREATE POLICY "Anyone can read their uploaded documents"
ON storage.objects
FOR SELECT
USING (bucket_id = 'application-documents');