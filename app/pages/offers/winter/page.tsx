import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import PageTitle from '@/app/components/ui/page-title'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Zimovanje',
    description: 'Zimovanje 2025/2026. godine, Italija, Francuska, Austrija, Švajcarska, Srbija, Bugarska, Slovenija, Bosna i Hercegovina',
    keywords: [
        'zimovanje',
        'zimovanje 2025',
        'zimovanje 2026',
        'skijanje 2025',
        'skijanje 2026',
        'last minute zimovanje',
        'last minute skijanje',
        'skijanje kopaonik',
        'last minute kopaonik',
        'skijanje alpi',
        'italija skijanje',
        'francuska skijanje',
        'austrija skijanje',
        'švajcarska skijanje',
        'srbija skijanje',
        'bugarska skijanje',
        'bansko skijanje',
        'slovenija skijanje',
        'jahorina skijanje'
    ]
}

export default function Winter() {
    const startDate = dayjs(new Date() > new Date('2025-12-01') ? new Date() : '2025-12-01').format('YYYY-MM-DD')
    const endDate = dayjs('2026-03-15').format('YYYY-MM-DD')

    const url = '/pages/search-results?startDate=' + startDate + '&endDate=' + endDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'italy_winter', srb: 'Italija' },
        { eng: 'france_winter', srb: 'Francuska' },
        { eng: 'austria_winter', srb: 'Austrija' },
        { eng: 'swiss_winter', srb: 'Švajcarska' },
        { eng: 'serbia_winter', srb: 'Srbija' },
        { eng: 'bulgaria_winter', srb: 'Bugarska' },
        { eng: 'slovenia_winter', srb: 'Slovenija' },
        { eng: 'bih_winter', srb: 'Bosna i Hercegovina' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
            <PageTitle title='Zimovanje 2025/2026.' description='Otkrijte najlepše destinacije za nezaboravno zimovanje. Izdvojili smo najatraktivnije ponude za zimu 2025/2026. godine.' />
            <ImageGrid images={images} />
        </div>
    )
}