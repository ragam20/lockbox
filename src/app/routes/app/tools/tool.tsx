import { KeyRound, Settings2, type LucideIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { ContentLayout } from "@/components/layouts/content-layout";
import { Head } from "@/components/seo/head";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TuningArgon } from "./tab/tuning-argon";
import { GeneratePassword } from "./tab/generate-password";

export const ToolRoute = () => {
  return (
    <ContentLayout>
      <Head title="Peralatan" description="tools" />
      <div className="mx-auto w-full max-w-screen-2xl p-4 md:p-6">
        <h1 className="type-heading-1 mb-6">Alat</h1>
        <ToolTab />
      </div>
    </ContentLayout>
  );
};

type ToolSection = {
  value: string;
  title: string;
  icon: LucideIcon;
  section: React.ReactNode;
};

const toolsSections: ToolSection[] = [
  {
    value: "algo-tuning",
    title: "Pengaturan Algoritma",
    icon: Settings2,
    section: <TuningArgon />,
  },
  {
    value: "generate-password",
    title: "Password Acak",
    icon: KeyRound,
    section: <GeneratePassword />,
  },
];

const ToolTab = () => {
  return (
    <Tabs defaultValue={toolsSections[0].value} className="gap-0">
      <TabsPrimitive.List
        aria-label="Kategori alat"
        className="mb-6 flex flex-wrap gap-1 border-b pb-3"
      >
        {toolsSections.map(({ value, title, icon: Icon }) => (
          <TabsPrimitive.Trigger key={value} value={value} asChild>
            <Button
              variant="ghost"
              className="px-3 text-muted-foreground data-[state=active]:bg-primary/15 data-[state=active]:text-foreground data-[state=active]:font-semibold data-[state=active]:[&_svg]:text-highlight"
            >
              <Icon />
              {title}
            </Button>
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>

      {toolsSections.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          {item.section}
        </TabsContent>
      ))}
    </Tabs>
  );
};
