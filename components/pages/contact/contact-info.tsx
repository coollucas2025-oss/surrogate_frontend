import Image from "next/image";
import ContactForm from "./contact-form";
import Link from "next/link";

export default function ContactInfo() {
  return (
    <>
      <section className="pt-6 pb-6 md:pt-5 md:pb-12 mt-[60px] md:mt-[120px] border-b border-b-dark-teal/10">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-10 lg:gap-20 space-y-10 md:space-y-0">
            <div className="space-y-6 md:space-y-8">
              <div className="space-y-2 md:space-y-6">
                <h3 className="text-dark-teal font-cab text-4xl md:text-5xl md:leading-[150%]">Get in touch</h3>
                <p className="text-dark-teal text-base md:text-lg font-sat font-normal leading-[150%]">Our team would love to hear from you.</p>
              </div>
              <ul className=" space-y-2 md:space-y-4">
                <li className="text-dark-teal font-medium flex items-center gap-4">
                  <Image height={24} width={24} src="/images/icons/icon-18.svg" alt="icon" />
                  <Link href="mailto:hello@findsurrogate.com" className="text-dark-teal text-sm md:text-base font-sat font-normal leading-[150%]">hello@findsurrogate.com</Link>
                </li>
                <li className="text-dark-teal font-medium flex items-center gap-4">
                  <Image height={24} width={24} src="/images/icons/icon-19.svg" alt="icon" />
                  <Link
                    target="_blank"
                    href="https://www.google.com/maps/place/Spain/data=!4m2!3m1!1s0xc42e3783261bc8b:0xa6ec2c940768a3ec?sa=X&ved=1t:242&ictx=111"
                    className="text-dark-teal text-sm md:text-base font-sat font-normal leading-[150%]"
                  >
                    611 North Brand Boulevard Glendale, CA 91203
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              {/* contact form start */}
              <ContactForm />
              {/* contact form end */}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
