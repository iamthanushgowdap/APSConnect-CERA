// src/lib/supabase-storage.ts
import { supabase } from './supabase';

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  url: string;
  uploaded: boolean;
}

export class SupabaseStorage {
  private static readonly BUCKET_NAME = 'chat-attachments';
  private static readonly MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
  private static readonly ALLOWED_EXTENSIONS = new Set([
    'png', 'jpg', 'jpeg', 'webp', 'gif',
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv',
  ]);
  private static readonly ALLOWED_MIME_TYPES = new Set([
    'image/png', 'image/jpeg', 'image/webp', 'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain', 'text/csv',
  ]);

  /**
   * Upload a file to Supabase storage
   */
  static async uploadFile(file: File, userId: string): Promise<UploadedFile> {
    try {
      if (file.size > this.MAX_FILE_SIZE_BYTES) {
        throw new Error('File exceeds the 10 MB upload limit.');
      }

      const rawExt = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() || '' : '';
      const safeExt = rawExt.replace(/[^a-z0-9]/g, '');
      if (!this.ALLOWED_EXTENSIONS.has(safeExt)) {
        throw new Error('File type is not allowed. Upload images, PDFs, Office documents, TXT, or CSV files.');
      }

      if (!file.type || !this.ALLOWED_MIME_TYPES.has(file.type)) {
        throw new Error('Unsupported file MIME type.');
      }

      console.log(`📤 Uploading file: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);

      // Create a unique filename under the user's folder
      const fileName = `${userId}/${Date.now()}-${Math.random().toString(36).substring(2)}.${safeExt}`;

      console.log(`📁 Target filename: ${fileName}`);

      // Upload the file
      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('❌ Upload failed:', error);
        console.error('🔍 Full error details:', JSON.stringify(error, null, 2));
        console.error('💡 Common issues:');
        console.error('   - User not authenticated');
        console.error('   - Bucket policies not configured correctly');
        console.error('   - File size too large');
        console.error('   - Network connectivity issues');

        // Check if user is authenticated
        const { data: { user } } = await supabase.auth.getUser();
        console.log('👤 Current user:', user ? `ID: ${user.id}` : 'Not authenticated');

        throw new Error(`File upload failed: ${error.message}`);
      }

      console.log('✅ Upload successful');

      // Get the public URL
      const { data: urlData } = supabase.storage
        .from(this.BUCKET_NAME)
        .getPublicUrl(fileName);

      const result = {
        name: file.name,
        size: file.size,
        type: file.type,
        url: urlData.publicUrl,
        uploaded: true
      };

      console.log('🔗 Public URL generated:', result.url.substring(0, 50) + '...');
      return result;

    } catch (error) {
      console.error('❌ File upload failed completely:', error instanceof Error ? error.message : String(error));
      console.error('🔍 No fallback available - file storage is required');
      throw error;
    }
  }

  /**
   * Upload multiple files
   */
  static async uploadFiles(files: File[], userId: string): Promise<UploadedFile[]> {
    const uploadPromises = files.map(file => this.uploadFile(file, userId));
    return Promise.all(uploadPromises);
  }

  /**
   * Delete a file from storage
   */
  static async deleteFile(fileUrl: string): Promise<void> {
    try {
      // Extract full bucket-relative object path (preserves `${userId}/filename`)
      const marker = `/object/public/${this.BUCKET_NAME}/`;
      const idx = fileUrl.indexOf(marker);
      const objectPath = idx !== -1
        ? decodeURIComponent(fileUrl.slice(idx + marker.length).split('?')[0])
        : fileUrl.split('/').slice(-2).join('/').split('?')[0];

      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove([objectPath]);

      if (error) {
        console.error('Delete error:', error);
        throw error;
      }
    } catch (error) {
      console.error('File delete failed:', error);
      throw error;
    }
  }

  /**
   * Initialize storage bucket (check if exists, don't try to create)
   */
  static async initializeBucket(): Promise<void> {
    try {
      console.log('🔍 Checking chat-attachments bucket status...');

      // Check if bucket exists
      const { data: buckets, error: listError } = await supabase.storage.listBuckets();

      if (listError) {
        console.error('❌ Error listing buckets:', listError);
        console.warn('⚠️ Cannot verify bucket status. File uploads may not work.');
        return;
      }

      const bucketExists = buckets.some(bucket => bucket.name === this.BUCKET_NAME);

      if (bucketExists) {
        console.log('✅ Chat attachments bucket exists and is ready');

        // Test bucket access by trying to list objects (this tests read access)
        try {
          const { error: accessError } = await supabase.storage
            .from(this.BUCKET_NAME)
            .list('', { limit: 1 });

          if (accessError) {
            console.error('❌ Bucket read access error:', accessError.message);
            console.warn('⚠️ Bucket exists but read policies may be incorrect');
            console.warn('💡 Check that SELECT policy allows access');
          } else {
            console.log('✅ Bucket read access verified');
          }
        } catch (testError) {
          console.warn('⚠️ Could not test bucket read access:', testError instanceof Error ? testError.message : String(testError));
        }

        // Read-only check (no client-side test file uploads)
        console.log('🎯 Chat attachments bucket ready');

      } else {
        console.log('❌ Chat attachments bucket does not exist');
        console.warn('📝 Please create a bucket named "chat-attachments" in your Supabase Storage dashboard');
        console.warn('🔧 Make sure it is set as a PUBLIC bucket');
        console.warn('🔐 Add the required RLS policies for file uploads');
      }
    } catch (error) {
      console.error('❌ Bucket initialization error:', error);
      console.warn('⚠️ Storage may not work properly. Please check Supabase Storage setup.');
    }
  }

  /**
   * Download a file by URL (works for both Supabase and blob URLs)
   */
  static async downloadFile(url: string, filename: string = 'download'): Promise<void> {
    // Validate URL protocol once before any fetch or fallback
    let parsedUrl: URL | null = null;
    try {
      parsedUrl = new URL(url, window.location.origin);
    } catch {
      parsedUrl = null;
    }

    const isBlob = parsedUrl?.protocol === 'blob:';
    const isHttp = parsedUrl?.protocol === 'https:' || parsedUrl?.protocol === 'http:';
    if (!parsedUrl || (!isBlob && !isHttp)) {
      throw new Error('Blocked unsafe download URL');
    }

    const safeHref = parsedUrl.toString();
    const isSupabaseHost =
      isHttp &&
      (parsedUrl.hostname.endsWith('.supabase.co') ||
        parsedUrl.hostname.endsWith('.supabase.in'));

    try {
      if (isSupabaseHost) {
        const testResponse = await fetch(safeHref, { method: 'HEAD' });
        if (!testResponse.ok) {
          throw new Error(`URL not accessible: ${testResponse.status}`);
        }

        const response = await fetch(safeHref);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        link.style.display = 'none';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      } else if (isBlob) {
        const link = document.createElement('a');
        link.href = safeHref;
        link.download = filename;
        link.style.display = 'none';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        window.open(safeHref, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback only with already-validated safeHref
      const link = document.createElement('a');
      link.href = safeHref;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      throw error;
    }
  }
}
