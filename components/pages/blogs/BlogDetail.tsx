"use client";
import Image from "next/image";
import Link from "next/link";
// import moment from "moment";
import DOMPurify from "dompurify";
import { useEffect, useState } from "react";
import "react-quill-new/dist/quill.snow.css";
import "./blog-detail.css"; // We'll create this file next
import { ArrowLeftIcon } from "lucide-react";
import { IoHeartSharp } from "react-icons/io5";
import Skeleton from "react-loading-skeleton";

interface BlogDetailProps {
  post: {
    id: number;
    title: string;
    alt: string;
    excerpt: string;
    content: string;
    featuredImage: string;
    publishDate: string;
    updatedAt: string;
    categories: Array<{ id: number; name: string }>;
    tags: Array<{ id: number; name: string }>;
  };
}

const BlogDetail: React.FC<BlogDetailProps> = ({ post }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    // This ensures proper styling of the Quill content
    if (typeof document !== "undefined") {
      const contentWrappers = document.querySelectorAll(".blog-content-wrapper img");
      contentWrappers.forEach((img) => {
        img.classList.add("max-w-full", "h-auto", "my-4", "rounded-lg");
      });
    }
  }, []);

  // Format dates
  // const formattedDate = moment(post.publishDate).format("MMMM DD, YYYY");

  // console.log(post.content);

  // Clean content for security - using same settings as preview mode
  // const sanitizedContent = isMounted
  //   ? DOMPurify.sanitize(post.content, {
  //       ADD_ATTR: ["target", "style", "class", "id", "data-*"],
  //       ADD_TAGS: ["iframe", "style", "script"],
  //       ALLOW_UNKNOWN_PROTOCOLS: true,
  //     })
  //   : "";

  // console.log(sanitizedContent);

  return (
    <article className="container mx-auto pt-7 pb-7 md:pt-5 md:pb-12 mt-[70px] md:mt-[90px]">
      {/* Back to Blogs Link */}
      <div className="mb-6 md:mb-8">
        <Link href="/blog" className="hover:underline flex items-center text-sm">
          {/* react icon */}
          <ArrowLeftIcon className="w-4 h-4 mr-1 text-bright-turquoise" />
          <span className="text-bright-turquoise font-sat text-base font-normal">Back to all blogs</span>
        </Link> 
      </div>
      <div className="text-start my-6 md:my-10">
        <h1 className="text-left text-3xl md:text-5xl font-bold text-[#002D40] mb-4 md:mb-8 font-cab leading-[130%]">
          {post.title}
        </h1>
      </div>
      {/* Hero Image */}
      <div className="w-full aspect-[16/7] object-cover rounded-lg relative mb-3">
        <Image
          src={post.featuredImage || "/images/blog-placeholder.jpg"}
          alt={post.alt}
          width={800}
          height={600}
          className="image-fill-cover rounded-lg object-cover"
        />
      </div>

      <div className="flex flex-col md:flex-row md:gap-20 mt-6 md:mt-10 gap-8 font-sat">
        <div className="w-full">
          {/* Main Content */}
          <div className="prose prose-lg mx-auto blog-wrapper font-sat">
            {isMounted ? (
              <div
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(post.content, {
                    ADD_ATTR: ["target", "style", "class", "id", "data-*"],
                    ADD_TAGS: ["iframe", "style", "script"],
                    ALLOW_UNKNOWN_PROTOCOLS: true,
                  }),
                }}
              />
            ) : (
              <div className="prose prose-lg max-w-7xl mx-auto font-sat">
                <Skeleton count={10} height={20} className="mb-4" />
                <Skeleton count={8} height={20} className="mb-4" />
                <Skeleton count={5} height={20} className="mb-4" />
              </div>
            )}
          </div>
        </div>

        {/* Sticky Aside Section */}
        <aside className="md:ml-10 w-full md:w-auto md:flex-shrink-0 font-sat">
          <div className=" md:top-6 space-y-5">
            {/* Find Your Perfect Surrogate Card */}
            <div className="bg-dark-teal text-white rounded-xl p-6 shadow-lg w-full md:w-[370px]">
              <div className="flex justify-center mb-4 py-4 md:py-5">
                <Image
                  src="/images/blogs/women.svg"
                  alt="Surrogate Icon"
                  width={39.16082763671875}
                  height={74.96826934814453}
                  className="text-white"
                />
              </div>

              <h3 className="text-lg md:text-xl text-white font-semibold text-center mb-2">
                Find Your Perfect Surrogate
              </h3>
              <p className="text-bright-turquoise text-sm text-center mb-4">
                SAY GOODBYE TO EXPENSIVE AGENCY FEES!
              </p>

              <ul className="space-y-3 mb-6 text-xs md:text-[12px]">
                <li className="flex text-white items-start">
                  <IoHeartSharp className="min-w-[20px] min-h-[20px] w-4 h-4 mr-2 text-white" />
                  Access a larger pool of independent surrogates.
                </li>
                <li className="flex text-white items-start">
                  <IoHeartSharp className="min-w-[20px] min-h-[20px] w-4 h-4 mr-2 text-white" />
                  Match faster & easier - no middleman, no hassle.
                </li>
                <li className="flex text-white items-start">
                  <IoHeartSharp className="min-w-[20px] min-h-[20px] w-4 h-4 mr-2 text-white" />
                  Full control over your journey, without high costs.
                </li>
              </ul>

              <Link href="https://findsurrogate.com/register">
                <button className="w-full bg-white text-teal-800 font-bold py-3 px-4 rounded-lg hover:bg-gray-100 transition duration-200 text-sm md:text-base">
                  FIND YOUR MATCH NOW
                </button>
              </Link>
            </div>

            {/* Find Your Ideal Parent Card */}
            <div className="bg-white border-2 border-black rounded-xl p-6 shadow-lg w-full md:w-[370px]">
              <div className="flex justify-center mb-4py-4 md:py-5 py-6 md:py-10">
                <Image
                  src="/images/blogs/FAMILY.svg"
                  alt="Parent Icon"
                  width={48}
                  height={74}
                  className="text-gray-600"
                />
              </div>

              <h3 className="text-lg md:text-xl font-semibold text-center mb-2 text-gray-800">
                Find Your Ideal Parent
              </h3>
              <p className="text-bright-turquoise text-sm text-center mb-4">
                SET YOUR OWN TERMS AND COMPENSATION
              </p>

              <ul className="space-y-3 mb-6 text-xs md:text-[12px] text-dark-teal">
                <li className="flex items-start">
                  <IoHeartSharp className="min-w-[20px] min-h-[20px] w-4 h-4 mr-2" />
                  Find parents who share your values and vision.
                </li>
                <li className="flex items-start">
                  <IoHeartSharp className="min-w-[20px] min-h-[20px] w-4 h-4 mr-2" />
                  Talk to as many parents as you like - no limits, no pressure.
                </li>
                <li className="flex items-start">
                  <IoHeartSharp className="min-w-[20px] min-h-[20px] w-4 h-4 mr-2" />
                  Enjoy full freedom without being tied to an agency.
                </li>
              </ul>

              <Link href="https://findsurrogate.com/register">
                <button
                  aria-label="Start your journey today"
                  className="w-full bg-dark-teal font-sat text-white font-medium py-3 px-4 rounded-lg transition duration-200 text-sm md:text-base">
                  START YOUR JOURNEY TODAY
                </button>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
};

export default BlogDetail;
