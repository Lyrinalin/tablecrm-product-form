"use client";

import { useState, KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface SeoKeywordsInputProps {
    value: string[];
    onChange: (keywords: string[]) => void;
}

export function SeoKeywordsInput({ value, onChange }: SeoKeywordsInputProps) {
    const [inputValue, setInputValue] = useState("");

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            const keyword = inputValue.trim();
            if (keyword && !value.includes(keyword)) {
                onChange([...value, keyword]);
            }
            setInputValue("");
        }
        if (e.key === "Backspace" && !inputValue && value.length > 0) {
            onChange(value.slice(0, -1));
        }
    };

    const removeKeyword = (keyword: string) => {
        onChange(value.filter((k) => k !== keyword));
    };

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5 min-h-[32px]">
                {value.map((keyword) => (
                    <Badge
                        key={keyword}
                        variant="secondary"
                        className="gap-1 cursor-pointer hover:bg-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive-foreground))] transition-colors"
                        onClick={() => removeKeyword(keyword)}
                    >
                        {keyword}
                        <X className="h-3 w-3" />
                    </Badge>
                ))}
            </div>
            <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Введите ключевое слово и нажмите Enter"
            />
        </div>
    );
}
