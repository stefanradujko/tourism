import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import Underline from '@/app/components/ui/underline'
import dayjs from 'dayjs'

export default function Winter() {
    const startDate = dayjs(new Date() > new Date('2025-12-01') ? new Date() : '2025-12-01').format('DD.MMMM.YYYY')
    const endDate = dayjs('2026-03-31').format('DD.MMMM.YYYY')

    const url = '/pages/search-results?startDate=' + startDate + '&endDate=' + endDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'italy_winter', srb: 'Italija' },
        { eng: 'france_winter', srb: 'Francuska' },
        { eng: 'austria_winter', srb: 'Austrija' },
        { eng: 'switzerland_winter', srb: 'Švajcarska' },
        { eng: 'serbia_winter', srb: 'Srbija' },
        { eng: 'bulgaria_winter', srb: 'Bugarska' },
        { eng: 'slovenia_winter', srb: 'Slovenija' },
        { eng: 'bih_winter', srb: 'Bosna i Hercegovina' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 lg:py-14 space-y-8'>
            <div className='w-fit mx-auto text-center'>
                <div className='text-center space-y-5'>
                    <div className='text-4xl font-bold w-fit mx-auto'>
                        <h1>Zimovanje 2025/2026.</h1>
                        <Underline className='mt-1' />
                    </div>
                    <p className='text-faint text-sm max-w-2xl'>
                        Otkrijte najlepše destinacije za nezaboravno zimovanje. Izdvojili smo najatraktivnije ponude za zimu 2025/2026. godine.
                    </p>
                </div>
            </div>
            <ImageGrid images={images} />
        </div>
    )
}