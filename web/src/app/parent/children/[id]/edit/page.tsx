"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function EditChildPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [language, setLanguage] = useState<"ru" | "kz">("ru");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    api
      .getChild(id)
      .then(({ child }) => {
        setName(child.name);
        setAge(String(child.age));
        setLanguage(child.language);
      })
      .catch(() => router.push("/parent/children"))
      .finally(() => setIsLoading(false));
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await api.updateChild(id, { name: name.trim(), age: Number(age), language });
      router.push(`/parent/children/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить изменения");
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-center text-4xl py-20 animate-bounce-gentle">👶</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href={`/parent/children/${id}`} className="text-sm text-muted-foreground hover:text-primary">
          ← Назад к профилю
        </Link>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="font-display text-2xl">Редактировать профиль</CardTitle>
          <CardDescription>PIN-код меняется в разделе «Настройки»</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-xl text-sm">{error}</div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Имя ребенка</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                required
                className="rounded-xl h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">Возраст (4-10 лет)</Label>
              <Input
                id="age"
                type="number"
                min="4"
                max="10"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
                className="rounded-xl h-12"
              />
            </div>

            <div className="space-y-2">
              <Label>Язык обучения</Label>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={language === "ru" ? "default" : "outline"}
                  className="flex-1 h-12 rounded-xl"
                  onClick={() => setLanguage("ru")}
                >
                  🇷🇺 Русский
                </Button>
                <Button
                  type="button"
                  variant={language === "kz" ? "default" : "outline"}
                  className="flex-1 h-12 rounded-xl"
                  onClick={() => setLanguage("kz")}
                >
                  🇰🇿 Қазақша
                </Button>
              </div>
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl" disabled={isSaving}>
              {isSaving ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
