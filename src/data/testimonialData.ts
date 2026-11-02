import { IMAGES } from '@/constant/IMAGES';

export type Testimonial = {
  id: string;
  name: string;
  location: string;
  rating: number;
  review: string;
  product: {
    name: string;
    price: number;
    originalPrice?: number;
    image: string;
  };
};

export const testimonials: Testimonial[] = [
  {
    id: 'tm-1',
    name: 'Tanvir Ahmed Chowdhury',
    location: 'Dhaka',
    rating: 5,
    review:
      '"SHAZ-এর কাশ্মীরি শালের কোয়ালিটি সত্যিই রাজকীয়! পাড়ের নকশা এবং কাপড়ের ওজন একদম পারফেক্ট। পাঞ্জাবির সাথে পরলে অসাধারণ লাগে। ঢাকায় অর্ডারের পরের দিনই ডেলিভারি পেয়েছি। Highly recommended!"',
    product: {
      name: 'Imperial Ivory Paisley Kashmiri Shawl',
      price: 2450,
      originalPrice: 3200,
      image: IMAGES.new_arrival_1,
    },
  },
  {
    id: 'tm-2',
    name: 'Nusrat Jahan',
    location: 'Chattogram',
    rating: 5,
    review:
      '"বাবার জন্য এবং আমার স্বামীর জন্য দুইটা কাশ্মীরি শাল অর্ডার করেছিলাম। ১০০% এক্সপোর্ট কোয়ালিটির উষ্ণতা আর সফটনেস দেখে পরিবারের সবাই মুগ্ধ। গিফট বক্সিং এবং প্যাকেজিংও খুব প্রিমিয়াম ছিল।"',
    product: {
      name: 'Royal Mahogany Border Kashmiri Shawl',
      price: 2650,
      originalPrice: 3450,
      image: IMAGES.new_arrival_2,
    },
  },
  {
    id: 'tm-3',
    name: 'Mahmudul Hasan',
    location: 'Sylhet',
    rating: 5,
    review:
      '"শীতের রাতে কিংবা বিয়ের দাওয়াতে পরার জন্য এর চেয়ে সুন্দর শাল আর হতে পারে না। ছবিতে যেমন দেখেছি, হাতে পেয়ে তার চেয়েও বেশি ভালো লেগেছে। বর্ডারের কাজটা খুব নিখুঁত।"',
    product: {
      name: 'Sozni Heritage Ivory Kashmiri Shawl',
      price: 2290,
      originalPrice: 2950,
      image: IMAGES.new_arrival_3,
    },
  },
  {
    id: 'tm-4',
    name: 'Farhana Yeasmin',
    location: 'Rajshahi',
    rating: 5,
    review:
      '"পশমিনা টাচ শালটি শাড়ির সাথে পরার জন্য নিয়েছিলাম। এত হালকা অথচ দারুণ ওম দেয়! ক্যাশ অন ডেলিভারিতে খুব সহজেই পেয়েছি। SHAZ-এর কাস্টমার সার্ভিস সত্যিই প্রশংসনীয়।"',
    product: {
      name: 'Artisanal Pashmina Touch Paisley Wrap',
      price: 2550,
      originalPrice: 3300,
      image: IMAGES.new_arrival_4,
    },
  },
];
