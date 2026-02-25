"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
    Package,
    FileText,
    Search,
    MapPin,
    DollarSign,
    Loader2,
    CheckCircle2,
    Tag,
    AlertCircle,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { SeoKeywordsInput } from "@/components/seo-keywords-input";
import { createProduct } from "@/lib/api";

const productSchema = z.object({
    name: z.string().min(1, "Название товара обязательно"),
    type: z.string().min(1, "Выберите тип"),
    description_short: z.string().min(1, "Введите краткое описание"),
    description_long: z.string().optional().default(""),
    code: z.string().min(1, "Введите артикул"),
    unit: z.coerce.number().int().positive("Выберите единицу измерения"),
    category: z.coerce.number().int().positive("Выберите категорию"),
    cashback_type: z.string().min(1, "Выберите тип кэшбэка"),
    seo_title: z.string().optional().default(""),
    seo_description: z.string().optional().default(""),
    seo_keywords: z.array(z.string()).default([]),
    global_category_id: z.coerce.number().int().positive("Выберите глобальную категорию"),
    marketplace_price: z.coerce.number().positive("Укажите цену"),
    chatting_percent: z.coerce.number().min(0).max(100).default(0),
    address: z.string().optional().default(""),
    latitude: z.coerce.number().optional().default(0),
    longitude: z.coerce.number().optional().default(0),
});

type ProductFormData = z.infer<typeof productSchema>;

const UNITS = [
    { value: 116, label: "Штуки" },
    { value: 112, label: "Литры" },
    { value: 166, label: "Килограммы" },
    { value: 6, label: "Метры" },
    { value: 55, label: "Квадратные метры" },
];

const CATEGORIES = [
    { value: 2477, label: "Общая категория" },
    { value: 2478, label: "Электроника" },
    { value: 2479, label: "Одежда" },
    { value: 2480, label: "Еда и напитки" },
    { value: 2481, label: "Товары для дома" },
    { value: 2482, label: "Спорт и отдых" },
];

const GLOBAL_CATEGORIES = [
    { value: 127, label: "Товары" },
    { value: 128, label: "Услуги" },
    { value: 129, label: "Цифровые товары" },
];

const CASHBACK_TYPES = [
    { value: "lcard_cashback", label: "Кэшбэк по карте лояльности" },
    { value: "percent", label: "Процент от покупки" },
    { value: "fixed", label: "Фиксированный" },
];

// Mapping: which fields belong to which tab
const TAB_FIELDS: Record<string, (keyof ProductFormData)[]> = {
    main: ["name", "type", "code", "unit", "category", "global_category_id", "marketplace_price", "cashback_type", "chatting_percent"],
    description: ["description_short", "description_long"],
    seo: ["seo_title", "seo_description", "seo_keywords"],
    extra: ["address", "latitude", "longitude"],
};

const FIELD_LABELS: Record<string, string> = {
    name: "Название товара",
    type: "Тип",
    code: "Артикул",
    description_short: "Краткое описание",
    marketplace_price: "Цена",
};

export function ProductForm() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [showTabErrors, setShowTabErrors] = useState(false);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm<ProductFormData>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            type: "product",
            unit: 116,
            category: 2477,
            global_category_id: 127,
            cashback_type: "lcard_cashback",
            chatting_percent: 4,
            marketplace_price: 0,
            seo_keywords: [],
            latitude: 0,
            longitude: 0,
        },
    });

    const seoKeywords = watch("seo_keywords");

    // Compute which tabs have errors
    const tabErrors: Record<string, string[]> = {};
    for (const [tab, fields] of Object.entries(TAB_FIELDS)) {
        const errs: string[] = [];
        for (const field of fields) {
            if (errors[field]) {
                errs.push(FIELD_LABELS[field] || field);
            }
        }
        if (errs.length > 0) tabErrors[tab] = errs;
    }

    const hasTabError = (tab: string) => showTabErrors && tabErrors[tab];

    const onSubmit = async (data: ProductFormData) => {
        setIsSubmitting(true);
        setIsSuccess(false);
        setShowTabErrors(false);
        try {
            await createProduct(data);
            setIsSuccess(true);
            toast.success("Карточка товара успешно создана!", {
                description: `Товар «${data.name}» добавлен в систему.`,
            });
            reset();
            setShowTabErrors(false);
        } catch (error) {
            toast.error("Ошибка при создании товара", {
                description:
                    error instanceof Error ? error.message : "Попробуйте ещё раз",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const onInvalid = () => {
        setShowTabErrors(true);
        // Collect all error messages
        const allErrors: string[] = [];
        for (const tabErrs of Object.values(tabErrors)) {
            allErrors.push(...tabErrs);
        }
        // Also check fresh errors from formState
        const errorFields = Object.keys(errors) as (keyof ProductFormData)[];
        const freshErrors = errorFields.map(f => FIELD_LABELS[f] || String(errors[f]?.message || f));
        const uniqueErrors = [...new Set([...allErrors, ...freshErrors])];

        toast.error("Заполните обязательные поля", {
            description: uniqueErrors.length > 0
                ? `Не заполнено: ${uniqueErrors.join(", ")}`
                : "Проверьте все вкладки формы",
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6">
            <Tabs defaultValue="main" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="main" className="gap-2 relative">
                        <Package className="h-4 w-4" />
                        <span className="hidden sm:inline">Основное</span>
                        {hasTabError("main") && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />}
                    </TabsTrigger>
                    <TabsTrigger value="description" className="gap-2 relative">
                        <FileText className="h-4 w-4" />
                        <span className="hidden sm:inline">Описание</span>
                        {hasTabError("description") && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />}
                    </TabsTrigger>
                    <TabsTrigger value="seo" className="gap-2 relative">
                        <Search className="h-4 w-4" />
                        <span className="hidden sm:inline">SEO</span>
                        {hasTabError("seo") && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />}
                    </TabsTrigger>
                    <TabsTrigger value="extra" className="gap-2 relative">
                        <MapPin className="h-4 w-4" />
                        <span className="hidden sm:inline">Адрес</span>
                        {hasTabError("extra") && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />}
                    </TabsTrigger>
                </TabsList>

                {/* === ОСНОВНАЯ ИНФОРМАЦИЯ === */}
                <TabsContent value="main">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5 text-blue-400" />
                                Основная информация
                            </CardTitle>
                            <CardDescription>
                                Укажите название, тип, артикул и ценовые параметры товара
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {/* Название */}
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    Название товара <span className="text-red-400">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    placeholder="Например: Смартфон Samsung Galaxy S24"
                                    {...register("name")}
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-400">{errors.name.message}</p>
                                )}
                            </div>

                            {/* Тип + Артикул */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>
                                        Тип <span className="text-red-400">*</span>
                                    </Label>
                                    <Select
                                        defaultValue="product"
                                        onValueChange={(val) => setValue("type", val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Выберите тип" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="product">Товар</SelectItem>
                                            <SelectItem value="service">Услуга</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="code">
                                        Артикул (код) <span className="text-red-400">*</span>
                                    </Label>
                                    <Input
                                        id="code"
                                        placeholder="SKU-12345"
                                        {...register("code")}
                                    />
                                    {errors.code && (
                                        <p className="text-sm text-red-400">
                                            {errors.code.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <Separator />

                            {/* Категория + Глобальная категория */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>
                                        Категория <span className="text-red-400">*</span>
                                    </Label>
                                    <Select
                                        defaultValue="2477"
                                        onValueChange={(val) =>
                                            setValue("category", parseInt(val))
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Выберите категорию" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CATEGORIES.map((cat) => (
                                                <SelectItem key={cat.value} value={String(cat.value)}>
                                                    {cat.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Глобальная категория</Label>
                                    <Select
                                        defaultValue="127"
                                        onValueChange={(val) =>
                                            setValue("global_category_id", parseInt(val))
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Глобальная категория" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {GLOBAL_CATEGORIES.map((cat) => (
                                                <SelectItem key={cat.value} value={String(cat.value)}>
                                                    {cat.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Ед. измерения */}
                            <div className="space-y-2">
                                <Label>Единица измерения</Label>
                                <Select
                                    defaultValue="116"
                                    onValueChange={(val) => setValue("unit", parseInt(val))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Единица измерения" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {UNITS.map((u) => (
                                            <SelectItem key={u.value} value={String(u.value)}>
                                                {u.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <Separator />

                            {/* Цена + Кэшбэк */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="marketplace_price" className="flex items-center gap-1">
                                        <DollarSign className="h-3.5 w-3.5" />
                                        Цена (₽) <span className="text-red-400">*</span>
                                    </Label>
                                    <Input
                                        id="marketplace_price"
                                        type="number"
                                        placeholder="500"
                                        {...register("marketplace_price")}
                                    />
                                    {errors.marketplace_price && (
                                        <p className="text-sm text-red-400">
                                            {errors.marketplace_price.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label>Тип кэшбэка</Label>
                                    <Select
                                        defaultValue="lcard_cashback"
                                        onValueChange={(val) => setValue("cashback_type", val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Тип кэшбэка" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CASHBACK_TYPES.map((cb) => (
                                                <SelectItem key={cb.value} value={cb.value}>
                                                    {cb.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="chatting_percent">Процент кэшбэка (%)</Label>
                                    <Input
                                        id="chatting_percent"
                                        type="number"
                                        placeholder="4"
                                        min={0}
                                        max={100}
                                        {...register("chatting_percent")}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* === ОПИСАНИЕ === */}
                <TabsContent value="description">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-emerald-400" />
                                Описание товара
                            </CardTitle>
                            <CardDescription>
                                Добавьте краткое и подробное описание товара
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="description_short">
                                    Краткое описание <span className="text-red-400">*</span>
                                </Label>
                                <Textarea
                                    id="description_short"
                                    placeholder="Краткое описание товара для каталога..."
                                    rows={3}
                                    {...register("description_short")}
                                />
                                {errors.description_short && (
                                    <p className="text-sm text-red-400">
                                        {errors.description_short.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description_long">Подробное описание</Label>
                                <Textarea
                                    id="description_long"
                                    placeholder="Полное описание товара с характеристиками..."
                                    rows={8}
                                    {...register("description_long")}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* === SEO === */}
                <TabsContent value="seo">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Search className="h-5 w-5 text-violet-400" />
                                SEO-параметры
                            </CardTitle>
                            <CardDescription>
                                Настройте метаданные для поисковых систем
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="seo_title">SEO заголовок</Label>
                                <Input
                                    id="seo_title"
                                    placeholder="Заголовок для поисковых систем"
                                    {...register("seo_title")}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="seo_description">SEO описание</Label>
                                <Textarea
                                    id="seo_description"
                                    placeholder="Мета-описание для поисковой выдачи..."
                                    rows={3}
                                    {...register("seo_description")}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="flex items-center gap-1">
                                    <Tag className="h-3.5 w-3.5" />
                                    Ключевые слова
                                </Label>
                                <SeoKeywordsInput
                                    value={seoKeywords}
                                    onChange={(keywords) => setValue("seo_keywords", keywords)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* === АДРЕС === */}
                <TabsContent value="extra">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="h-5 w-5 text-orange-400" />
                                Адрес и местоположение
                            </CardTitle>
                            <CardDescription>
                                Укажите адрес и координаты точки продажи
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="address">Адрес</Label>
                                <Input
                                    id="address"
                                    placeholder="ул. Примерная 1, Москва, Россия"
                                    {...register("address")}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="latitude">Широта</Label>
                                    <Input
                                        id="latitude"
                                        type="number"
                                        step="any"
                                        placeholder="55.7558"
                                        {...register("latitude")}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="longitude">Долгота</Label>
                                    <Input
                                        id="longitude"
                                        type="number"
                                        step="any"
                                        placeholder="37.6173"
                                        {...register("longitude")}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Кнопка отправки */}
            <div className="flex justify-end">
                <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="min-w-[200px] bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-semibold shadow-lg shadow-blue-500/25 transition-all duration-300"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Создание...
                        </>
                    ) : isSuccess ? (
                        <>
                            <CheckCircle2 className="h-4 w-4" />
                            Создано!
                        </>
                    ) : (
                        <>
                            <Package className="h-4 w-4" />
                            Создать товар
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
