import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Copy, X } from "lucide-react";
import type { TextRecord } from "@shared/schema";

interface TextRecordViewerProps {
  record: TextRecord;
  onClose: () => void;
}

export function TextRecordViewer({ record, onClose }: TextRecordViewerProps) {
  const { toast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(record.content);
      toast({ title: "Copied to clipboard" });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy text to clipboard",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="glass-strong max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-8">
            <span data-testid="text-viewer-title">{record.name}</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="glass-subtle rounded-lg p-4 max-h-96 overflow-auto">
            <pre className="whitespace-pre-wrap font-sans text-foreground" data-testid="text-viewer-content">
              {record.content}
            </pre>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              data-testid="button-close-viewer"
            >
              <X className="w-4 h-4 mr-2" />
              Close
            </Button>
            <Button
              onClick={handleCopy}
              data-testid="button-copy-text"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Text
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
