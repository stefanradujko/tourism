import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import PageTitle from '@/app/components/ui/page-title'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Evropa',
    description: 'Putovanja gradovima Evrope 2025. godine, Italija, Španija, Francuska, Mađarska, Češka, Turska, Malta, Portugal, Island',
    keywords: [
        'gradovi evrope',
        'jeftina putovanja evropski gradovi',
    ]
}

export default function Europe() {
    const startDate = dayjs(new Date()).format('YYYY-MM-DD')

    const url = '/pages/search-results?startDate=' + startDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'italy', srb: 'Italija' },
        { eng: 'spain', srb: 'Španija' },
        { eng: 'france', srb: 'Francuska' },
        { eng: 'hungary', srb: 'Mađarska' },
        { eng: 'czech', srb: 'Češka' },
        { eng: 'turkey', srb: 'Turska' },
        { eng: 'malta', srb: 'Malta' },
        { eng: 'portugal', srb: 'Portugal' },
        { eng: 'iceland', srb: 'Island' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 sm:py-6 xl:py-14 space-y-8'>
            <PageTitle title='Evropa 2025.' description='Otkrijte najlepše destinacije za nezaboravno putovanje. Izdvojili smo najatraktivnije ponude za evropu 2025. godine.' />
            <ImageGrid images={images} />
        </div>
    )
}