"use client";

import { use } from "react";
import AddEditBlogScreen from "@/components/pages/(admin)/BlogsManagement/AddEditBlogScreen";

const EditBlogPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = use(params);
  
  return (
    <div>
      <AddEditBlogScreen blogId={resolvedParams.id} />
    </div>
  );
};

export default EditBlogPage;
