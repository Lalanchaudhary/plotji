import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const linesToArray = (text) =>
  (text || "").split("\n").map((s) => s.trim()).filter(Boolean);

export const arrayToLines = (arr) => (arr || []).join("\n");

export const pairsToArray = (text, keyName = "label", valName = "value", numeric = true) =>
  (text || "").split("\n").map((s) => s.trim()).filter(Boolean).map((line) => {
    const idx = line.indexOf(":");
    if (idx === -1) return null;
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim();
    return { [keyName]: k, [valName]: numeric && !isNaN(Number(v)) ? Number(v) : v };
  }).filter(Boolean);

export const arrayToPairs = (arr, keyName = "label", valName = "value") =>
  (arr || []).map((o) => `${o[keyName]}:${o[valName]}`).join("\n");

export const F = ({ label, children, span = 1 }) => (
  <div className={`space-y-1.5 ${span === 2 ? "sm:col-span-2" : ""}`}>
    <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
    {children}
  </div>
);

export const TextField = ({ label, value, onChange, testId, span = 1, type = "text", placeholder }) => (
  <F label={label} span={span}>
    <Input
      type={type}
      data-testid={testId}
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
      className="h-10 rounded-lg"
    />
  </F>
);

export const AreaField = ({ label, value, onChange, testId, span = 2, rows = 3, placeholder }) => (
  <F label={label} span={span}>
    <Textarea data-testid={testId} value={value ?? ""} rows={rows} placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)} className="rounded-lg" />
  </F>
);
