import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import PageTitle from '@/app/components/ui/page-title'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Krstarenje',
    description: 'Krstarenje 2025. i 2026. godine Mediteranom, Dunavom, Atlantikom i Pacifikom',
    keywords: [
        'krstarenje',
        'krstarenje 2025',
        'krstarenje 2026',
        'krstarenje mediteranom',
        'krstarenje dunavom',
        'krstarenje srbija',
    ]
}

export default function Cruise() {
    const startDate = dayjs(new Date()).format('YYYY-MM-DD')

    const url = '/pages/search-results?startDate=' + startDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'mediterranean', srb: 'Krstarenje Mediteranom' },
        { eng: 'danube', srb: 'Krstarenje Dunavom' },
        { eng: 'atlantic', srb: 'Krstarenje severna Evropa' },
        { eng: 'pacific', srb: 'Krstarenje Atlantik i Pacifik' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
            <PageTitle title='Krstarenje 2025.' description='Otkrijte najlepše destinacije za nezaboravno putovanje. Izdvojili smo najatraktivnije ponude za krstarenje 2025. godine.' />
            <ImageGrid images={images} />
        </div>
    )
}