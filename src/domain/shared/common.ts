export interface BaseRecord {
  id: string;
  name: string;
  portrait: Blob | null;
}

export interface RichTextSection {
  title: string;
  content: string;
}
