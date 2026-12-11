import { VideoIcon } from '@lucide/vue';
import type { ViewCustomizeRole, ViewDescriptor } from '../types';
import { VideoLayerDescriptor } from '../layers/video.layer';

export const VideoViewCustomize: ViewCustomizeRole[] = [
    {
        role: 'showTime',
        label: 'Show Time',
        description: 'Show the time of the current frame over the video',
        default: false,
        inputType: 'checkbox',
    },
    {
        role: 'showStats',
        label: 'Show Stats',
        description: 'Show playback stats (frame rate, bitrate) over the video',
        default: false,
        inputType: 'checkbox',
    },
    {
        role: 'useWebCodecApi',
        label: 'Hardware Decoding',
        description: "Decode the video with the browser's WebCodecs API when it is available",
        default: true,
        inputType: 'checkbox',
    },
    {
        role: 'is360',
        label: '360° Video',
        description: 'Show the video as a 360° view that can be looked around in',
        default: false,
        inputType: 'checkbox',
    },
    {
        role: 'projection',
        label: 'Projection',
        description: 'How the 360° camera lays out its image in each frame',
        default: 'equirectangular',
        inputType: 'select',
        inputProps: {
            options: [
                { label: 'Equirectangular', value: 'equirectangular' },
                { label: 'Single Fisheye', value: 'single_fisheye' },
                { label: 'Dual Fisheye', value: 'dual_fisheye' },
                { label: 'Cubemap 3x2', value: 'cubemap' },
            ],
        },
        showWhen: { role: 'is360', equals: true },
    },
    {
        role: 'fisheyeFov',
        label: 'Fisheye Field of View (°)',
        description: 'Field of view of each fisheye lens, in degrees',
        default: 190,
        inputType: 'number',
        inputProps: { min: 90, max: 360, step: 1, format: 'degrees' },
        showWhen: { role: 'projection', equals: ['single_fisheye', 'dual_fisheye'] },
    },
];

export const VideoViewDescriptor: ViewDescriptor = {
    id: 'video',
    label: 'Video',
    description: 'Play a video feed.',
    icon: VideoIcon,
    layers: [VideoLayerDescriptor],
    supportsMultipleLayers: false,
    customize: VideoViewCustomize,
};
