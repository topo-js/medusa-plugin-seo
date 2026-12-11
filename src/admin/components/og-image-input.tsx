import { Button, Input, toast } from "@medusajs/ui";
import { Thumbnail } from "@medusajs/dashboard/components";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { uploadFile } from "../lib/queries";

type Props = {
  value: string;
  onChange: (value: string) => void;
  // The image used when the field is empty.
  fallback?: string | null;
};

// A URL field with an upload button: the file goes through the admin's file
// provider (POST /admin/uploads) and its URL is stored.
export const OgImageInput = ({ value, onChange, fallback }: Props) => {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file?: File) => {
    if (!file) {
      return;
    }

    setUploading(true);
    try {
      onChange(await uploadFile(file));
    } catch (err) {
      toast.error(
        t("topojsSeo.toast.uploadFailed", { message: (err as Error).message }),
      );
    } finally {
      setUploading(false);
      if (input.current) {
        input.current.value = "";
      }
    }
  };

  return (
    <div className="flex items-center gap-x-2">
      <Thumbnail src={value || fallback} />
      <Input
        className="flex-1"
        value={value}
        placeholder="https://"
        onChange={(e) => onChange(e.target.value)}
      />
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => upload(e.target.files?.[0])}
      />
      <Button
        type="button"
        size="small"
        variant="secondary"
        isLoading={uploading}
        onClick={() => input.current?.click()}
      >
        {t("topojsSeo.fields.upload")}
      </Button>
      {value && (
        <Button
          type="button"
          size="small"
          variant="transparent"
          onClick={() => onChange("")}
        >
          {t("topojsSeo.fields.remove")}
        </Button>
      )}
    </div>
  );
};
