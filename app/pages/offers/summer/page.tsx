import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import PageTitle from '@/app/components/ui/page-title'

export default function Summer() {
    const startDate = dayjs(new Date() > new Date('2025-06-01') ? new Date() : '2025-06-01').format('DD.MMMM.YYYY')
    const endDate = dayjs('2025-09-15').format('DD.MMMM.YYYY')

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
            <PageTitle title='Letovanje 2025.' description='Otkrijte najlepše destinacije za nezaboravno letovanje. Izdvojili smo najatraktivnije ponude za leto 2025. godine.' />
            <ImageGrid images={images} />
        </div>
    )
}