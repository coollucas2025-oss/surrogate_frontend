"use client";

import Button from "@/components/ui/button";
import Checkbox from "@/components/ui/checkbox";
import Textarea from "@/components/ui/textarea";
import useModal from "@/hooks/state/useModal";
import { reactSelectStyle } from "@/lib/utils";
import { Dialog, DialogPanel } from "@headlessui/react";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { IoCloseSharp } from "react-icons/io5";
import { FaCheck } from "react-icons/fa";
import { MdOutlineReport } from "react-icons/md";
import Select from "react-select";
import { useReportUser, useCheckIfReported } from "@/api/blockReport";
import { reportOptions } from "@/data/data";
import { X } from "lucide-react";

const ReportModal = () => {
  const [isBlockChecked, setIsBlockChecked] = useState(false);
  const { isReportOpen, setReportOpen, targetUserId } = useModal();
  const reportUserMutation = useReportUser();
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Check if user has already been reported
  const { data: reportStatus, isLoading: reportStatusLoading } = useCheckIfReported(targetUserId, {
    enabled: !!targetUserId && isReportOpen,
  });

  const {
    handleSubmit,
    register,
    formState: { errors },
    control,
    reset,
  } = useForm();

  // Reset form when modal opens or closes
  useEffect(() => {
    if (!isReportOpen) {
      reset();
      setIsBlockChecked(false);
      setSubmitSuccess(false);
    }
  }, [isReportOpen, reset]);

  const onSubmit = (data) => {
    if (!targetUserId) {
      return;
    }

    // Make description optional
    const descriptionText = data.description ? `: ${data.description}` : "";

    const reportData = {
      reportedId: targetUserId,
      issue: data.issue.value,
      description: data.description, // optional
      blockUser: isBlockChecked,
      reason: `${data.issue.value}${descriptionText}`,
    };

    reportUserMutation.mutate(reportData, {
      onSuccess: () => {
        setSubmitSuccess(true);
        setTimeout(() => {
          reset();
          setReportOpen(false);
          setSubmitSuccess(false);
        }, 2000);
      },
    });
  };
  // Utility function for rendering error messages
  const renderError = (error) => error && <p className="text-coral-red text-sm font-sat">{error.message}</p>;

  // Already reported view
  if (reportStatus?.reported && !submitSuccess) {
    return (
      <Dialog
        open={isReportOpen}
        as="div"
        className=" focus:outline-none fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-1"
        onClose={() => setReportOpen(false)}
      >
        <div className="fixed inset-0 z-10 w-screen overflow-y-auto ">
          <div className="flex min-h-full items-center justify-center p-4">
            <DialogPanel
              transition
              className="w-[465px] rounded-lg bg-white md:py-9 md:px-10 p-6 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0 space-y-6"
            >
              <div className="h-14 w-14 rounded-xl bg-orange-100 mx-auto grid place-items-center text-orange-600 text-2xl">
                <MdOutlineReport size={36} />
              </div>
              <div className="text-center space-y-2">
                <h6 className="text-2xl font-sat font-2xl text-dark-teal">Already Reported</h6>
                <p className="text-sm font-sat font-medium">
                  You have already reported this user. Our administrators will review your report.
                </p>
              </div>
              <div className="flex justify-center">
                <Button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  variant="danger"
                  className="px-10 font-sat font-medium"
                >
                  Close
                </Button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    );
  }

  // Success view
  if (submitSuccess) {
    return (
      <Dialog
        open={isReportOpen}
        as="div"
        className="relative z-20 focus:outline-none"
        onClose={() => setReportOpen(false)}
      >
        <div className="fixed inset-0 z-10 w-screen overflow-y-auto bg-black/80">
          <div className="md:flex min-h-full items-center justify-center p-2">
            <DialogPanel
              transition
              className="w-[465px] rounded-lg bg-white md:py-9 md:px-10 p-6 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0 space-y-6"
            >
              <div className="h-14 w-14 rounded-xl bg-green-100 mx-auto grid place-items-center text-green-600 text-2xl">
                {/* <FaCheck size={36} /> */}

                <Image
                  src="/images/icons/doubleTick.svg"
                  alt="double tick"
                  width={36}
                  height={36}
                />
              </div>
              <div className="text-center space-y-2">
                <h6 className="text-xl">Report Submitted</h6>
                <p className="text-sm">
                  Your report has been sent to our administrators. Thank you for helping us maintain
                  a safe community.
                </p>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={isReportOpen}
      as="div"
      className="fixed inset-0  focus:outline-none bg-black bg-opacity-50 flex items-center justify-center z-50 p-1"
      onClose={() => setReportOpen(false)}
    >
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-[436px] md:w-[535px] rounded-lg bg-white md:py-8 md:px-8 p-5 backdrop-blur-2xl duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0 space-y-5"
          >
            {/* Close Button */}
            <button
              aria-label="Close"
              type="button"
              onClick={() => setReportOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
            {/* <button
              aria-label="Close"
              type="button"
              onClick={() => setReportOpen(false)}
              disabled={reportUserMutation.isPending}
              className="absolute top-4 right-4 text-2xl text-ui-gray-400"
            >
              <IoCloseSharp />
            </button> */}

            <div className="h-14 w-14 rounded-xl bg-ui-gray-200 mx-auto grid place-items-center text-coral-red text-2xl">
              <Image height={36} width={36} src="/images/icons/icon-35.svg" alt="Report Icon" />
            </div>
            <div className="text-center space-y-2">
              <h6 className="font-sat text-2xl text-dark-teal">Report User</h6>
              <p className="font-sat text-base font-normal text-dark-teal">What would you like to report?</p>
            </div>

            {/* Form Section */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4">
                {/* Issue Selection */}
                <div className="space-y-2 font-sat font-medium">
                  <label htmlFor="issue" className="font-sat text-lg">Select the issue</label>
                  <Controller
                    control={control}
                    name="issue"
                    rules={{
                      required: "Issue is required",
                    }}
                    render={({ field: { value, onChange } }) => (
                      <Select
                        id="issue"
                        value={value}
                        onChange={onChange}
                        placeholder="Select issue"
                        options={reportOptions}
                        styles={reactSelectStyle}
                        isDisabled={reportUserMutation.isPending}
                      />
                    )}
                  />
                  {renderError(errors.issue)}
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label htmlFor="description" className="font-sat text-lg">Briefly explain the issue</label>
                  <Textarea
                    variant="outline"
                    className="w-full rounded-md border text-[#002D40] px-3 py-2 font-medium font-sat  border-[#EAEAEA] "
                    id="description"
                    {...register("description")}
                    placeholder="Please provide a short description."
                    disabled={reportUserMutation.isPending}
                  />

                </div>

                {/* Block User Checkbox */}
                <div className="space-y-2">
                  <div className="text-lg text-dark-teal font-sat flex items-center gap-3 cursor-pointer select-none">
                    <Checkbox
                      checked={isBlockChecked}
                      onChange={(e) => setIsBlockChecked(e.target.checked)}
                      variant="primary"
                      className=""
                      disabled={reportUserMutation.isPending}
                    />
                    Block the user
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  aria-label="Report to admin"
                  type="submit"
                  variant="danger"
                  className="w-full font-sat font-medium"
                  disabled={reportUserMutation.isPending}
                >
                  {reportUserMutation.isPending ? "SUBMITTING..." : "REPORT TO ADMIN"}
                </Button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
};

export default ReportModal;
