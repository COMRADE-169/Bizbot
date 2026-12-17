"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How does BizBot learn from my content?",
    a: "Add your website URL, upload PDFs, or paste in docs and FAQs. BizBot indexes your content in Firestore, then retrieves the most relevant passages to answer each question.",
  },
  {
    q: "Do I need to know how to code?",
    a: "No. The dashboard handles training, appearance and conversations. When you are ready to go live, copy one script tag into your site — or hand the snippet to your developer. It takes about a minute.",
  },
  {
    q: "Where is my data stored?",
    a: "In Firestore, protected by per-user security rules so only you can read your data. Content is never used to train shared models, and you can delete a source — or your whole knowledge base — at any time.",
  },
  {
    q: "Can I match the widget to my brand?",
    a: "Yes. Set the accent color, greeting message, avatar, launcher position and display name. The embed inherits your choices and stays fully responsive on mobile.",
  },
  {
    q: "What happens if I hit my message limit?",
    a: "Your bot keeps working. We email you at 80% usage, and you can upgrade or buy a top-up. Nothing switches off silently mid-conversation.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Absolutely. Plans are month-to-month and you can cancel from billing in two clicks. Your data stays available for export for 30 days after cancellation.",
  },
];

export function Faq() {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="faq-0"
      className="space-y-3"
    >
      {faqs.map((faq, index) => (
        <AccordionItem
          key={faq.q}
          value={`faq-${index}`}
          className="border-2 border-white/12 bg-[#0d0a1e]/85 px-4 pixel-shadow-sm transition-colors data-[state=open]:border-[#ffd166]/45 sm:px-5"
        >
          <AccordionTrigger className="items-center py-4 font-pixel-display text-lg font-medium text-white hover:no-underline sm:text-xl [&>svg]:size-5 [&>svg]:text-[#ffd166]">
            {faq.q}
          </AccordionTrigger>
          <AccordionContent className="max-w-2xl pb-5 text-sm leading-relaxed text-[#c9c1e2] sm:text-[15px]">
            {faq.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}