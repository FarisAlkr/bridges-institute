// The classroom photo gallery: every image, in display order.
//
// All of these are REAL photographs from Bridges lessons in Negev schools — never add an
// AI-generated or stock image here (client instruction).
//
// Each photo ships in two sizes, made from the originals with libvips:
//   <name>-sm.webp  800px wide       — the gallery grid
//   <name>.webp     up to 1800px     — the full-screen viewer
// Both were converted to sRGB and stripped of ALL metadata. That matters: phone photos
// carry EXIF GPS coordinates, which here would publish the location of the schools.
// To add a photo, keep it that way:
//   vips thumbnail IN OUT.webp[Q=80,keep=none] 1800 --height 1800 --size down --export-profile srgb
//   vips thumbnail IN OUT-sm.webp[Q=76,keep=none] 800 --height 100000 --size down --export-profile srgb
//
// `id` is also the key of the photo's alt text in `home:photos.alt.<id>` (en/he/ar).
// `width`/`height` are the intrinsic size of the LARGE file; the grid uses their ratio to
// reserve space before the image loads, so the page does not jump while scrolling.
import speakingLesson from "@/assets/gallery/speaking-lesson.webp";
import speakingLessonSm from "@/assets/gallery/speaking-lesson-sm.webp";
import coloursLesson from "@/assets/gallery/colours-lesson.webp";
import coloursLessonSm from "@/assets/gallery/colours-lesson-sm.webp";
import groupPictureCards from "@/assets/gallery/group-picture-cards.webp";
import groupPictureCardsSm from "@/assets/gallery/group-picture-cards-sm.webp";
import slideLesson from "@/assets/gallery/slide-lesson.webp";
import slideLessonSm from "@/assets/gallery/slide-lesson-sm.webp";
import describingPeople from "@/assets/gallery/describing-people.webp";
import describingPeopleSm from "@/assets/gallery/describing-people-sm.webp";
import classDiscussion from "@/assets/gallery/class-discussion.webp";
import classDiscussionSm from "@/assets/gallery/class-discussion-sm.webp";
import pictureCards from "@/assets/gallery/picture-cards.webp";
import pictureCardsSm from "@/assets/gallery/picture-cards-sm.webp";
import smallGroup from "@/assets/gallery/small-group.webp";
import smallGroupSm from "@/assets/gallery/small-group-sm.webp";
import feelingsLesson from "@/assets/gallery/feelings-lesson.webp";
import feelingsLessonSm from "@/assets/gallery/feelings-lesson-sm.webp";
import whiteboardLesson from "@/assets/gallery/whiteboard-lesson.webp";
import whiteboardLessonSm from "@/assets/gallery/whiteboard-lesson-sm.webp";
import worksheetHelp from "@/assets/gallery/worksheet-help.webp";
import worksheetHelpSm from "@/assets/gallery/worksheet-help-sm.webp";
import youngClass from "@/assets/gallery/young-class.webp";
import youngClassSm from "@/assets/gallery/young-class-sm.webp";
import frontOfClass from "@/assets/gallery/front-of-class.webp";
import frontOfClassSm from "@/assets/gallery/front-of-class-sm.webp";
import oneToOne from "@/assets/gallery/one-to-one.webp";
import oneToOneSm from "@/assets/gallery/one-to-one-sm.webp";

export type ClassroomPhoto = {
  id: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
};

// Width of every `-sm` file — the `w` descriptor in the grid's srcset.
export const THUMB_WIDTH = 800;

// Order is the order of the grid AND of the viewer's previous/next. The grid fills its
// columns top to bottom, so this list is three runs of near-equal height — one per desktop
// column — each opening with a different kind of shot (wide room, close-up, slide) so the
// first row does not repeat itself. On phones the same list splits into two columns after
// `pictureCards`, so the second column opens on `describingPeople`; keep a wide classroom
// shot out of that slot or the top row shows two near-identical rooms side by side.
export const CLASSROOM_PHOTOS: ClassroomPhoto[] = [
  { id: "speakingLesson", src: speakingLesson, thumb: speakingLessonSm, width: 1800, height: 1350 },
  { id: "coloursLesson", src: coloursLesson, thumb: coloursLessonSm, width: 1200, height: 1600 },
  {
    id: "groupPictureCards",
    src: groupPictureCards,
    thumb: groupPictureCardsSm,
    width: 1800,
    height: 1350,
  },
  { id: "feelingsLesson", src: feelingsLesson, thumb: feelingsLessonSm, width: 1800, height: 1350 },
  { id: "youngClass", src: youngClass, thumb: youngClassSm, width: 1800, height: 1013 },
  { id: "worksheetHelp", src: worksheetHelp, thumb: worksheetHelpSm, width: 1350, height: 1800 },
  { id: "pictureCards", src: pictureCards, thumb: pictureCardsSm, width: 1800, height: 1350 },
  {
    id: "describingPeople",
    src: describingPeople,
    thumb: describingPeopleSm,
    width: 1200,
    height: 1600,
  },
  {
    id: "classDiscussion",
    src: classDiscussion,
    thumb: classDiscussionSm,
    width: 1800,
    height: 1350,
  },
  { id: "slideLesson", src: slideLesson, thumb: slideLessonSm, width: 1800, height: 1013 },
  { id: "smallGroup", src: smallGroup, thumb: smallGroupSm, width: 1200, height: 1600 },
  {
    id: "whiteboardLesson",
    src: whiteboardLesson,
    thumb: whiteboardLessonSm,
    width: 1800,
    height: 1350,
  },
  { id: "frontOfClass", src: frontOfClass, thumb: frontOfClassSm, width: 1800, height: 1350 },
  { id: "oneToOne", src: oneToOne, thumb: oneToOneSm, width: 1600, height: 1200 },
];
