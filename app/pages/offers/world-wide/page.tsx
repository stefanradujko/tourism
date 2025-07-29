import ImageGrid from '@/app/components/ui/image-grid'
import { ImageGridOption } from '@/app/lib/utils'
import Underline from '@/app/components/ui/underline'
import dayjs from 'dayjs'

export default function WorldWide() {
    const startDate = dayjs(new Date()).format('DD.MMMM.YYYY')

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
        <div className='py-4 lg:py-14 space-y-8'>
            <div className='w-fit mx-auto text-center'>
                <div className='text-center space-y-5'>
                    <div className='text-4xl font-bold w-fit mx-auto'>
                        <h1>Daleka Putovanja 2025.</h1>
                        <Underline className='mt-1' />
                    </div>
                    <p className='text-faint text-sm max-w-2xl'>
                        Otkrijte najlepše destinacije za nezaboravno putovanje. Izdvojili smo najatraktivnije ponude za daleka putovanja 2025. godine.
                    </p>
                </div>
            </div>
            <ImageGrid images={images} />
        </div>
    )
}