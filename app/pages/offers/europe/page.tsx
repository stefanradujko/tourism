import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import Underline from '@/app/components/ui/underline'
import dayjs from 'dayjs'

export default function Europe() {
    const startDate = dayjs(new Date()).format('DD.MMMM.YYYY')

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
        <div className='py-4 lg:py-14 space-y-8'>
            <div className='w-fit mx-auto text-center'>
                <div className='text-center space-y-5'>
                    <div className='text-4xl font-bold w-fit mx-auto'>
                        <h1>Evropa 2025.</h1>
                        <Underline className='mt-1' />
                    </div>
                    <p className='text-faint text-sm max-w-2xl'>
                        Otkrijte najlepše destinacije za nezaboravno putovanje. Izdvojili smo najatraktivnije ponude za evropu 2025. godine.
                    </p>
                </div>
            </div>
            <ImageGrid images={images} />
        </div>
    )
}