import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import Underline from '@/app/components/ui/underline'
import dayjs from 'dayjs'

export default function Summer() {
    const startDate = dayjs(new Date() > new Date('2025-06-01') ? new Date() : '2025-06-01').format('DD.MMMM.YYYY')
    const endDate = dayjs('2025-09-15').format('DD.MMMM.YYYY')

    const url = '/pages/search-results?location=greece&startDate=' + startDate + '&endDate=' + endDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'greece', srb: 'Grčka' },
        { eng: 'montenegro', srb: 'Crna Gora' },
        { eng: 'italy', srb: 'Italija' },
        { eng: 'turkey', srb: 'Turska' },
        { eng: 'spain', srb: 'Španija' },
        { eng: 'egypt', srb: 'Egipat' },
        { eng: 'tunisia', srb: 'Tunis' },
        { eng: 'cyprus', srb: 'Kipar' },
        { eng: 'malta', srb: 'Malta' },
        { eng: 'bulgaria', srb: 'Bugarska' },
        { eng: 'slovenia', srb: 'Slovenija' },
        { eng: 'croatia', srb: 'Hrvatska' },
        { eng: 'albania', srb: 'Albanija' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + eng)
    )

    return (
        <div className='py-3 lg:py-12'>
            <div className='w-fit mx-auto text-center mb-5'>
                <h1 className='text-3xl sm:text-4xl font-extrabold tracking-wide'>Letovanje 2025.</h1>
                <Underline />
            </div>
            <ImageGrid images={images} />
        </div>
    )
}