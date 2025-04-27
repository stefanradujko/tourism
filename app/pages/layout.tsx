import TopBar from '@/app/components/top-bar/top-bar'
import BottomBar from '@/app/components/bottom-bar/bottom-bar'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='grid grid-rows-[100px_auto_auto]'>
      <TopBar />
      <div className='grid grid-flow-col auto-cols-fr bg-secondary min-h-[calc(100vh-100px)] p-3 sm:p-0'>
        <div className='hidden xl:block'>

        </div>
        <div className='col-span-8 2xl:col-span-4'>
          {children}
        </div>
        <div className='hidden xl:block'>

        </div>
      </div>
      <BottomBar />
    </div>
  )
}
