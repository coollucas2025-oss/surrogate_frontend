
import BlogsManagementScreen from '@/components/pages/(admin)/BlogsManagement/BlogsManagementScreen'
// import { parseVars } from '@/lib/helpers'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Blogs Management | FindSurrogate',
    description: 'Blogs Management Page for FindSurrogate',
  }
  
  const BlogsManagementPage: React.FC = async () => {
  
    return (
      <div>
        {/* blog management component */}
        <BlogsManagementScreen />
      </div>
    )
  }
  
  export default BlogsManagementPage