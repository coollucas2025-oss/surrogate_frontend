import React from 'react'

export default function NoDataFound({ text }: { text: string }) {
  return (
    <div className='flex justify-center w-full h-full '>
      <div className='border border-secondary rounded-xl px-10 py-10 my-10'>
        <h1 className='text-secondaryText font-medium py-10'>{text}</h1>
      </div>
    </div>
  )
}
