import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import PageTitle from '@/app/components/ui/page-title'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Daleka Putovanja',
    description: 'Daleka Putovanja 2025/2026. godine, Tajland, Kina, Japan, Indija, Maldivi, Ujedinjeni Arapski Emirati, Brazil, Meksiko, Kuba, Dominikanska Republika, Sjedinjene Američke Države',
    keywords: [
        'tajland putovanje',
        'kina putovanje',
        'japan putovanje',
        'indija putovanje',
        'maldivi putovanje',
        'dubai putovanje',
        'brazil putovanje',
        'meksiko putovanje',
        'kuba putovanje',
        'dominikanska republika putovanje',
        'amerika putovanje'
    ]
}

export default function WorldWide() {
    const startDate = dayjs(new Date()).format('YYYY-MM-DD')

    const url = '/pages/search-results?startDate=' + startDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'thailand', srb: 'Tajland' },
        { eng: 'china', srb: 'Kina' },
        { eng: 'japan', srb: 'Japan' },
        { eng: 'india', srb: 'Indija' },
        { eng: 'maldives', srb: 'Maldivi' },
        { eng: 'uae', srb: 'Ujedinjeni Arapski Emirati' },
        { eng: 'brazil', srb: 'Brazil' },
        { eng: 'mexico', srb: 'Meksiko' },
        { eng: 'cuba', srb: 'Kuba' },
        { eng: 'dominican', srb: 'Dominikanska Republika' },
        { eng: 'usa', srb: 'Sjedinjene Američke Države' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
            <PageTitle title='Daleka Putovanja 2025/2026.' description='Otkrijte najlepše destinacije za nezaboravno putovanje. Izdvojili smo najatraktivnije ponude za daleka putovanja 2025/2026. godine.' />
            <ImageGrid images={images} />
        </div>
    )
}