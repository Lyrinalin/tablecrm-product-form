import { ProductForm } from "@/components/product-form";
import { Package } from "lucide-react";

export default function Home() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[hsl(var(--background))] via-[hsl(222,84%,6%)] to-[hsl(var(--background))]">
            {/* Header */}
            <header className="border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]/80 backdrop-blur-sm sticky top-0 z-40">
                <div className="container mx-auto px-4 h-16 flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                            <Package className="h-4 w-4 text-white" />
                        </div>
                        <span className="font-semibold text-lg">TableCRM</span>
                    </div>
                    <span className="text-[hsl(var(--muted-foreground))] text-sm hidden sm:inline">
                        / Создание карточки товара
                    </span>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8 max-w-3xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight mb-2">
                        Новый товар
                    </h1>
                    <p className="text-[hsl(var(--muted-foreground))]">
                        Заполните форму для создания карточки товара в системе TableCRM
                    </p>
                </div>

                <ProductForm />
            </main>

            {/* Footer */}
            <footer className="border-t border-[hsl(var(--border))] mt-16">
                <div className="container mx-auto px-4 py-6 text-center text-sm text-[hsl(var(--muted-foreground))]">
                    TableCRM Product Form — Тестовое задание
                </div>
            </footer>
        </div>
    );
}
