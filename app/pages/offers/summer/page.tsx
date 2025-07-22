import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import Underline from '@/app/components/ui/underline'
import dayjs from 'dayjs'

export default function Summer() {
    const startDate = dayjs(new Date() > new Date('2025-06-01') ? new Date() : '2025-06-01').format('DD.MMMM.YYYY')
    const endDate = dayjs('2025-09-15').format('DD.MMMM.YYYY')

    const url = '/pages/search-results?startDate=' + startDate + '&endDate=' + endDate + '&numAdults=2&children=0'

    const countries = [
        { eng: 'greece', srb: 'Grčka' },
        { eng: 'montenegro', srb: 'Crna Gora' },
        { eng: 'italy', srb: 'Italija' },
        { eng: 'turkey', srb: 'Turska' },
        { eng: 'spain', srb: 'Španija' },
        { eng: 'egypt', srb: 'Egipat' },
        { eng: 'tunisia', srb: 'Tunis' },
        { eng: 'cyprus', srb: 'Kipar' },
        { eng: 'malta', srb: 'Malta' },
        { eng: 'bulgaria', srb: 'Bugarska' },
        { eng: 'slovenia', srb: 'Slovenija' },
        { eng: 'croatia', srb: 'Hrvatska' },
        { eng: 'albania', srb: 'Albanija' },
    ]

    const images = countries.map(({ eng, srb }) =>
        new ImageGridOption('/proprietery/' + eng + '.jpg', srb, url + '&location=' + srb)
    )

    return (
        <div className='py-4 lg:py-14 space-y-8'>
            <div className='w-fit mx-auto text-center'>
                <div className='text-center space-y-5'>
                    <div className='text-4xl font-bold w-fit mx-auto'>
                        <h1>Letovanje 2025.</h1>
                        <Underline className='mt-1' />
                    </div>
                    <p className='text-faint text-sm max-w-2xl'>
                        Otkrijte najlepše destinacije za nezaboravno letovanje. Izdvojili smo najatraktivnije ponude za 2025. godinu.
                    </p>
                </div>
            </div>
            <ImageGrid images={images} />
        </div>
    )
}