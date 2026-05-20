export interface FileAttachment {
  name: string;
  mimeType: string;
  data: string; // base64 string or plain text content
  isText: boolean;
  size: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  codeBlocks?: { language: string; code: string }[];
  isImage?: boolean;
  imageUrl?: string;
  isPlaceholder?: boolean;
  timestamp: Date;
  attachment?: {
    name: string;
    mimeType: string;
    isText: boolean;
  };
}

export interface CEOStats {
  respectLevel: number;
  jokesTold: number;
  codesWritten: number;
  imagesGenerated: number;
  serverUptime: string;
}
