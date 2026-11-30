// Store policy content. REVIEW AND EDIT before launch: these are sensible
// defaults for a Bangladeshi gadget shop, not legal advice.
import { DELIVERY_TIME, SITE_NAME } from "./site";

export type Policy = {
  slug: string;
  title: string;
  description: string;
  updated: string;
  sections: { heading: string; body: string[] }[];
  /** Optional Bangla version, shown when the visitor picks বাংলা. */
  bn?: { title: string; sections: { heading: string; body: string[] }[] };
};

export const POLICIES: Policy[] = [
  {
    slug: "shipping-policy",
    title: "Shipping & delivery policy",
    description: `Delivery areas, charges and delivery times for ${SITE_NAME} orders across Bangladesh.`,
    updated: "2026-10-09",
    sections: [
      {
        heading: "Delivery areas",
        body: ["We deliver to all 64 districts of Bangladesh through our own riders inside Dhaka and trusted courier partners outside Dhaka."],
      },
      {
        heading: "Delivery time",
        body: [
          `Inside Dhaka: ${DELIVERY_TIME.insideDhaka} after order confirmation.`,
          `Outside Dhaka: ${DELIVERY_TIME.outsideDhaka} after order confirmation.`,
          "Orders placed after 6 PM, on Fridays or on public holidays are processed the next working day.",
        ],
      },
      {
        heading: "Delivery charges",
        body: ["Delivery charges are shown at checkout before you place the order. Orders above the free-delivery amount shown on the product page are delivered free."],
      },
      {
        heading: "Order confirmation",
        body: ["Our team calls or messages you to confirm every order before dispatch. Please keep your phone reachable."],
      },
      {
        heading: "Receiving your parcel",
        body: ["Please check the parcel in front of the delivery person. If the box is damaged or the product is wrong, refuse the parcel and contact us immediately."],
      },
    ],
  },
  {
    slug: "return-policy",
    title: "Return & refund policy",
    description: `How to return or replace a product bought from ${SITE_NAME}, and how refunds work.`,
    updated: "2026-11-30",
    sections: [
      {
        heading: "1. 7-day replacement",
        body: [
          "If a product arrives damaged, defective or different from what you ordered, you can request a replacement within 7 days of the date you receive the delivery.",
          "After 7 days, technical and electronic defects are handled under our warranty claim policy.",
        ],
      },
      {
        heading: "2. Conditions",
        body: [
          "Original box & sticker: The product must be returned in its original box with all accessories, along with the official warranty sticker.",
          "Intact sticker: Do not tear, remove, or tamper with the official warranty sticker on the product or box. Returns cannot be accepted if the sticker is missing or damaged.",
          "Change-of-mind returns are accepted only for unopened, sealed products.",
        ],
      },
      {
        heading: "3. What is not accepted",
        body: [
          "Physical damage after delivery (drops, cracks, dents, water/liquid damage, or mishandling).",
          "Electrical short circuits or burnouts caused by improper voltage, faulty chargers, or external power surges.",
        ],
      },
      {
        heading: "4. How to request",
        body: [
          "1. Contact us with your order number and a photo or short video of the issue.",
          "2. Send the product back to us with its original box and intact warranty sticker. Our team will inspect it and, if the claim is accepted, send you a brand-new replacement.",
        ],
      },
      {
        heading: "5. Refunds",
        body: ["If a replacement is not available, we refund the product price to your bKash or bank account within 7 working days after we receive and check the returned product. Delivery charges are refundable only when the mistake was ours."],
      },
    ],
    bn: {
      title: "রিটার্ন ও রিফান্ড নীতিমালা",
      sections: [
        {
          heading: "১. ৭ দিনের রিপ্লেসমেন্ট",
          body: [
            "পণ্য হাতে পাওয়ার সময় যদি তা ক্ষতিগ্রস্ত, ত্রুটিপূর্ণ বা অর্ডার করা পণ্যের থেকে ভিন্ন হয়, তাহলে ডেলিভারি রিসিভ করার দিন থেকে ৭ দিনের মধ্যে রিপ্লেসমেন্টের জন্য অনুরোধ করতে পারবেন।",
            "৭ দিন পার হওয়ার পর টেকনিক্যাল বা ইলেকট্রনিক ত্রুটি আমাদের ওয়ারেন্টি ক্লেইম নীতিমালা অনুযায়ী সমাধান করা হবে।",
          ],
        },
        {
          heading: "২. শর্তাবলি",
          body: [
            "অরিজিনাল বক্স ও স্টিকার: পণ্যটি অবশ্যই অরিজিনাল বক্স, সব এক্সেসরিজ এবং অফিশিয়াল ওয়ারেন্টি স্টিকারসহ ফেরত দিতে হবে।",
            "অক্ষত স্টিকার: পণ্য বা বক্সের সাথে থাকা অফিশিয়াল ওয়ারেন্টি স্টিকারটি ছেঁড়া, তোলা বা নষ্ট করা যাবে না। স্টিকার ছেঁড়া বা ক্ষতিগ্রস্ত হলে রিটার্ন গ্রহণযোগ্য হবে না।",
            "মত পরিবর্তনের কারণে রিটার্ন শুধুমাত্র না খোলা, সিল করা পণ্যের ক্ষেত্রে গ্রহণ করা হবে।",
          ],
        },
        {
          heading: "৩. যে ক্ষেত্রে রিটার্ন গ্রহণযোগ্য নয়",
          body: [
            "ডেলিভারির পর কোনো ধরনের বাহ্যিক বা ফিজিক্যাল ড্যামেজ (যেমন: হাত থেকে পড়ে যাওয়া, ভেঙে যাওয়া, ফাটা, পানি বা তরল পদার্থ ঢোকা কিংবা অসাবধানতাবশত ক্ষতি)।",
            "ভুল ভোল্টেজ, ত্রুটিপূর্ণ চার্জার বা বৈদ্যুতিক শর্ট সার্কিটের কারণে পণ্য পুড়ে বা নষ্ট হয়ে গেলে।",
          ],
        },
        {
          heading: "৪. কীভাবে অনুরোধ করবেন",
          body: [
            "১. আপনার অর্ডার নম্বর এবং সমস্যার একটি ছবি বা ছোট ভিডিওসহ আমাদের সাথে যোগাযোগ করুন।",
            "২. অরিজিনাল বক্স এবং অক্ষত ওয়ারেন্টি স্টিকারসহ পণ্যটি আমাদের কাছে পাঠান। আমাদের টিম পণ্যটি পরীক্ষা করবে এবং অনুরোধ গ্রহণযোগ্য হলে আপনাকে সম্পূর্ণ নতুন একটি পণ্য পাঠিয়ে দেবে।",
          ],
        },
        {
          heading: "৫. রিফান্ড",
          body: ["রিপ্লেসমেন্ট পণ্য না থাকলে, ফেরত পাঠানো পণ্যটি হাতে পেয়ে পরীক্ষা করার পর ৭ কর্মদিবসের মধ্যে পণ্যের মূল্য আপনার বিকাশ বা ব্যাংক অ্যাকাউন্টে ফেরত দেওয়া হবে। ভুল আমাদের হলে তবেই ডেলিভারি চার্জ ফেরত দেওয়া হবে।"],
        },
      ],
    },
  },
  {
    slug: "warranty-policy",
    title: "Warranty claim policy",
    description: `Warranty coverage, eligibility, exclusions and claim process for products bought from ${SITE_NAME}.`,
    updated: "2026-11-30",
    sections: [
      {
        heading: "1. Warranty coverage & period",
        body: [
          "Your order details are recorded at the time of purchase, and your warranty period begins on the date you receive the delivery.",
          "This warranty covers manufacturing, technical, and electronic defects that occur during normal use.",
        ],
      },
      {
        heading: "2. Eligibility requirements",
        body: [
          "To qualify for a warranty claim, the following conditions must be met:",
          "Original box & sticker: You must keep the original product packaging/box along with the official warranty sticker.",
          "Intact sticker: Do not tear, remove, or tamper with the official warranty sticker on the product or box. Claims cannot be accepted if the sticker is missing or damaged.",
        ],
      },
      {
        heading: "3. What is not covered (exclusions)",
        body: [
          "The warranty will be void if the product shows signs of:",
          "Physical damage (drops, cracks, dents, water/liquid damage, or mishandling).",
          "Electrical short circuits or burnouts caused by improper voltage, faulty chargers, or external power surges.",
        ],
      },
      {
        heading: "4. Claim & resolution process",
        body: [
          "1. Return for inspection: If your product develops a covered technical or electronic issue within the warranty period, please send the item back to us with its original box and intact warranty sticker.",
          "2. Repair or replacement: Our team will inspect the product to determine if the issue can be repaired. If it cannot be fixed, we will send you a brand-new replacement product.",
        ],
      },
    ],
    bn: {
      title: "ওয়ারেন্টি ক্লেইম নীতিমালা",
      sections: [
        {
          heading: "১. ওয়ারেন্টির আওতা ও সময়কাল",
          body: [
            "অর্ডার করার সময়ই আপনার অর্ডারের তথ্য আমাদের কাছে নথিভুক্ত রাখা হয় এবং আপনি যেদিন পণ্যটি হাতে পাবেন (ডেলিভারি রিসিভ করবেন), সেদিন থেকেই আপনার ওয়ারেন্টির সময়কাল গণনা শুরু হবে।",
            "সাধারণ ব্যবহারের সময় পণ্যে কোনো ধরনের টেকনিক্যাল বা ইলেকট্রনিক ত্রুটি দেখা দিলে তা এই ওয়ারেন্টির আওতাভুক্ত থাকবে।",
          ],
        },
        {
          heading: "২. ওয়ারেন্টি পাওয়ার শর্তাবলি",
          body: [
            "ওয়ারেন্টি সুবিধা পেতে নিচের শর্তগুলো অবশ্যই পূরণ করতে হবে:",
            "অরিজিনাল বক্স ও স্টিকার সংরক্ষণ: পণ্যের অরিজিনাল বক্স এবং অফিশিয়াল ওয়ারেন্টি স্টিকারটি অবশ্যই যত্নসহকারে সংরক্ষণ করতে হবে।",
            "অক্ষত স্টিকার: পণ্য বা বক্সের সাথে থাকা অফিশিয়াল ওয়ারেন্টি স্টিকারটি ছেঁড়া, তোলা বা নষ্ট করা যাবে না। স্টিকার ছেঁড়া বা ক্ষতিগ্রস্ত হলে কোনো ওয়ারেন্টি ক্লেইম গ্রহণযোগ্য হবে না।",
          ],
        },
        {
          heading: "৩. যা ওয়ারেন্টির আওতাভুক্ত নয়",
          body: [
            "নিচের যেকোনো একটি কারণ দেখা গেলে পণ্যের ওয়ারেন্টি বাতিল বলে গণ্য হবে:",
            "কোনো ধরনের বাহ্যিক বা ফিজিক্যাল ড্যামেজ (যেমন: হাত থেকে পড়ে যাওয়া, ভেঙে যাওয়া, ফাটা, পানি বা তরল পদার্থ ঢোকা কিংবা অসাবধানতাবশত ক্ষতি)।",
            "ভুল ভোল্টেজ, ত্রুটিপূর্ণ চার্জার বা বৈদ্যুতিক শর্ট সার্কিটের কারণে পণ্য পুড়ে বা নষ্ট হয়ে গেলে।",
          ],
        },
        {
          heading: "৪. ক্লেইম ও সমাধান প্রক্রিয়া",
          body: [
            "১. পরীক্ষার জন্য পণ্য ফেরত পাঠানো: ওয়ারেন্টি চলাকালীন পণ্যে কোনো টেকনিক্যাল বা ইলেকট্রনিক সমস্যা দেখা দিলে, অরিজিনাল বক্স এবং অক্ষত ওয়ারেন্টি স্টিকারসহ পণ্যটি আমাদের কাছে পাঠাতে হবে।",
            "২. মেরামত বা রিপ্লেসমেন্ট: আমাদের টিম পণ্যটি পরীক্ষা করে দেখবে সেটি মেরামত (ফিক্স) করা সম্ভব কি না। যদি মেরামত করা সম্ভব না হয়, তবে আমরা আপনাকে সম্পূর্ণ নতুন একটি ফ্রেশ পণ্য পাঠিয়ে দেব।",
          ],
        },
      ],
    },
  },
  {
    slug: "privacy-policy",
    title: "Privacy policy",
    description: `How ${SITE_NAME} collects, uses and protects your personal information.`,
    updated: "2026-10-09",
    sections: [
      {
        heading: "Information we collect",
        body: ["Name, phone number, email, delivery address and order details you give us when you create an account or place an order."],
      },
      {
        heading: "How we use it",
        body: ["To process and deliver orders, contact you about your orders, provide support and, if you subscribe, send offers. We never sell your information."],
      },
      {
        heading: "Sharing",
        body: ["We share only what is needed with delivery partners and payment providers to complete your order."],
      },
      {
        heading: "Your choices",
        body: ["You can update your details in My Account, unsubscribe from emails at any time, or ask us to delete your account by contacting us."],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms & conditions",
    description: `Terms that apply when you use the ${SITE_NAME} website and place orders.`,
    updated: "2026-10-09",
    sections: [
      {
        heading: "Orders",
        body: ["An order is confirmed only after our team confirms it with you. We may cancel an order if a product is out of stock or a price was shown incorrectly; any payment made is refunded in full."],
      },
      {
        heading: "Prices",
        body: ["All prices are in Bangladeshi Taka (BDT) and include applicable VAT. Prices and offers can change without notice."],
      },
      {
        heading: "Payment",
        body: ["We accept cash on delivery, bKash and bank transfer. For some high-value orders we may ask for an advance payment."],
      },
      {
        heading: "Product information",
        body: ["We try to show accurate product photos and specifications. Colours and minor details may vary slightly from the images."],
      },
    ],
  },
];

export const getPolicy = (slug: string) => POLICIES.find((p) => p.slug === slug);
