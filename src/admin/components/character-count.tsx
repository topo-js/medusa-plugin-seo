import { Text } from "@medusajs/ui";
import { useTranslation } from "react-i18next";

type Props = {
  value: string;
  recommended: number;
};

// "45 / 60" under a field; shown as a warning past the length Google displays.
export const CharacterCount = ({ value, recommended }: Props) => {
  const { t } = useTranslation();
  const count = value.trim().length;
  const over = count > recommended;

  return (
    <Text
      size="xsmall"
      className={over ? "text-ui-fg-error" : "text-ui-fg-muted"}
    >
      {t(over ? "topojsSeo.counterOver" : "topojsSeo.counter", {
        count,
        recommended,
      })}
    </Text>
  );
};
