"use client";

import { useAuth } from "@/app/authProvider";
import Button from "@/components/ui/button";
import Checkbox from "@/components/ui/checkbox";
import Input from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";

const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Please enter a valid email address"),
  message: z.string().min(1, "Message is required"),
  terms: z.boolean().refine(val => val === true, {
    message: "Please accept the terms to submit the form"
  })
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export default function ContactForm() {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
    watch,
    clearErrors,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      message: "",
      terms: false
    },
  });

  const termsAccepted = watch("terms");

  // Clear terms error when checkbox is checked
  useEffect(() => {
    if (termsAccepted && errors.terms) {
      clearErrors("terms");
    }
  }, [termsAccepted, errors.terms, clearErrors]);

  useEffect(() => {
    if (user) {
      if (user.name) {
        setValue("name", user.name);
      } else if (user.firstName || user.lastName) {
        setValue("name", `${user.firstName || ""} ${user.lastName || ""}`.trim());
      }

      if (user.email) {
        setValue("email", user.email);
      }
    }
  }, [user, setValue]);

  const onSubmit = async (data: ContactFormValues) => {
    try {
      setIsSubmitting(true);
      // Remove terms from data before sending to API
      const { terms, ...submitData } = data;
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/contact`, submitData);

      if (response.data.success) {
        toast.success(response.data.message || "Your message has been sent successfully");
        reset({ ...data, message: "", terms: false });
        // Navigate to home page after successful submission
        router.push('/');
      }
    } catch (error) {
      console.error("Contact form submission error:", error);
      toast.error(
        error.response?.data?.error?.message ||
        "Failed to send your message. Please try again later."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue("terms", e.target.checked);
    if (e.target.checked && errors.terms) {
      clearErrors("terms");
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4 md:space-y-6">
          <div className="space-y-2">
            <label className="text-base md:text-lg text-dark-teal font-medium font-sat leading-[150%]">Name</label>
            <Input
              type="text"
              variant="outline"
              fieldType="text"
              className="focus:border-bright-cyan rounded-md font-sat"
              {...register("name")}
            />
            {errors.name && <p className="text-sm text-coral-red font-sat">{`${errors.name.message}`}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-lg text-dark-teal font-medium font-sat leading-[150%]">Email</label>
            <Input
              type="email"
              variant="outline"
              fieldType="email"
              className="focus:border-bright-cyan font-sat rounded-md font-sat"
              {...register("email")}
            />
            {errors.email && <p className="text-sm text-coral-red font-sat">{`${errors.email.message}`}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-base md:text-lg text-dark-teal font-medium  font-sat leading-[150%]">Message</label>
            <Textarea
              placeholder="Type your message..."
              variant="outline"
              className="focus:border-bright-cyan rounded-md font-sat py-2"
              {...register("message")}
            />
            {errors.message && (
              <p className="text-sm text-coral-red font-sat ">{`${errors.message.message}`}</p>
            )}
          </div>
          <div className="space-y-2">
            <div className="text-base md:text-lg text-dark-teal flex items-center gap-3 cursor-pointer select-none font-sat">
              <Checkbox
                checked={termsAccepted}
                onChange={handleTermsChange}
                variant="primary"
                className="focus:border-bright-cyan font-sat leading-[150%]"
              />
              <div>
                I accept the <Link href="/terms" className="text-coral-red font-sat leading-[150%]">
                Terms
                </Link>
              </div>

            </div>
            {errors.terms && (
              <p className="text-sm text-coral-red font-sat ">{`${errors.terms.message}`}</p>
            )}
          </div>
          <Button
            disabled={isSubmitting}
            type="submit"
            variant="danger"
            className="w-full font-sat"
          >
            {isSubmitting ? "SENDING..." : "SEND MESSAGE"}
          </Button>
        </div>
      </form>
    </>
  );
}
