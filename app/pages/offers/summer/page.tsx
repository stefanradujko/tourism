import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import PageTitle from '@/app/components/ui/page-title'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Letovanje',
    description: 'Letovanje 2026. godine, Grčka, Crna Gora, Italija, Turska, Španija, Egipat, Tunis, Kipar, Malta, Bugarska, Slovenija, Hrvatska, Albanija',
    keywords: [
        'letovanje 2026',
        'letovanje grčka 2026',
        'grčka leto 2026',
        'last minute grčka',
        'letovanje crna gora 2026',
        'crna gora leto 2026',
        'last minute crna gora',
        'letovanje italija 2026',
        'last minute italija',
        'italija leto 2026',
        'letovanje turska 2026',
        'turska leto 2026',
        'last minute turska',
        'letovanje španija 2026',
        'španija leto 2026',
        'last minute španija',
        'letovanje egipat 2026',
        'last minute egipat',
        'egipat leto 2026',
        'letovanje tunis 2026',
        'tunis leto 2026',
        'last minute tunis',
        'letovanje kipar 2026',
        'last minute kipar',
        'kipar leto 2026',
        'letovanje malta 2026',
        'malta leto 2026',
        'last minute malta',
        'letovanje bugarska 2026',
        'last minute bugarska',
        'bugarska leto 2026',
        'letovanje slovenija 2026',
        'slovenija leto 2026',
        'last minute slovenija',
        'letovanje hrvatska 2026',
        'hrvatska leto 2026',
        'last minute hrvatska',
        'letovanje albanija 2026',
        'last minute albanija',
        'albanija leto 2026'
    ]
}

export default function Summer() {
    const startDate = dayjs(new Date() > new Date('2026-06-01') ? new Date() : '2026-06-01').format('YYYY-MM-DD')
    const endDate = dayjs('2026-09-15').format('YYYY-MM-DD')

    const url = '/pages/search-results?startDate=' + startDate + '&endDate=' + endDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'greece_summer', srb: 'Grčka' },
        { eng: 'montenegro_summer', srb: 'Crna Gora' },
        { eng: 'italy_summer', srb: 'Italija' },
        { eng: 'turkey_summer', srb: 'Turska' },
        { eng: 'spain_summer', srb: 'Španija' },
        { eng: 'egypt_summer', srb: 'Egipat' },
        { eng: 'tunisia_summer', srb: 'Tunis' },
        { eng: 'cyprus_summer', srb: 'Kipar' },
        { eng: 'malta_summer', srb: 'Malta' },
        { eng: 'bulgaria_summer', srb: 'Bugarska' },
        { eng: 'slovenia_summer', srb: 'Slovenija' },
        { eng: 'croatia_summer', srb: 'Hrvatska' },
        { eng: 'albania_summer', srb: 'Albanija' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
            <PageTitle title='Letovanje 2026.' description='Otkrijte najlepše destinacije za nezaboravno letovanje. Izdvojili smo najatraktivnije ponude za leto 2026. godine.' />
            <ImageGrid images={images} />
        </div>
    )
}