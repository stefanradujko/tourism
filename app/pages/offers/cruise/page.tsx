import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import dayjs from 'dayjs'
import PageTitle from '@/app/components/ui/page-title'

export default function Cruise() {
    const startDate = dayjs(new Date()).format('DD.MMMM.YYYY')

    const url = '/pages/search-results?startDate=' + startDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'mediterranean', srb: 'Mediteran' },
        { eng: 'atlantic', srb: 'Atlantik' },
        { eng: 'pacific', srb: 'Pacifik' },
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