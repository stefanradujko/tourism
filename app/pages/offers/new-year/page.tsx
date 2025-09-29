import ImageGrid from '@/app/components/ui/image-grid'
import PageTitle from '@/app/components/ui/page-title'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Nova Godina',
    description: 'Nova Godina 2026. godine, doček Budimpešta, Rim, Prag, Amsterdam, Beč, Malta, Solun',
    keywords: [
        'nova godina 2026',
        'docek nove godine',
        'docek nove godine 2026',
        'nova godina 2026 putovanja',
        'nova godina last minute',
        'nova godina budimpešta',
        'nova godina rim',
        'nova godina prag',
        'nova godina amsterdam',
        'nova godina beč',
        'malta nova godina',
        'solun nova godina'
    ]
}

export default function NewYear() {
    const startDate = dayjs(new Date() > new Date('2025-12-29') ? new Date() : '2025-12-29').format('YYYY-MM-DD')
    const endDate = dayjs('2025-12-31').format('YYYY-MM-DD')

    const url = '/pages/search-results?startDate=' + startDate + '&endDate=' + endDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'hungary_new_year', srb: 'Mađarska' },
        { eng: 'italy_new_year', srb: 'Italija' },
        { eng: 'czech_new_year', srb: 'Češka' },
        { eng: 'netherlands_new_year', srb: 'Holandija' },
        { eng: 'austria_new_year', srb: 'Austrija' },
        { eng: 'france_new_year', srb: 'Francuska' },
        { eng: 'malta_new_year', srb: 'Malta' },
        { eng: 'germany_new_year', srb: 'Nemačka' },
        { eng: 'poland_new_year', srb: 'Poljska' },
        { eng: 'turkey_new_year', srb: 'Turska' },
        { eng: 'greece_new_year', srb: 'Grčka' },
        { eng: 'usa_new_year', srb: 'Sjedinjene Američke Države' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
            <PageTitle title='Nova Godina 2026.' description='Otkrijte najlepše destinacije za nezaboravno putovanje. Izdvojili smo najatraktivnije ponude za proslavu nove godine 2026. godine.' />
            <ImageGrid images={images} />
        </div>
    )
}