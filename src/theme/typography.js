export const fonts = {
  display: 'Sora-Bold',
  heading: 'Sora-SemiBold',
  subheading: 'Sora-Medium',

  bodyRegular: 'DMSans-Regular',
  bodyMedium: 'DMSans-Medium',
  bodySemibold: 'DMSans-SemiBold'
};

export const textStyles = {
  h1: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.5
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.3
  },
  h3: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 26 },
  h4: { fontFamily: fonts.subheading, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.bodyRegular, fontSize: 15, lineHeight: 22 },
  bodySmall: { fontFamily: fonts.bodyRegular, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.bodyRegular, fontSize: 11, lineHeight: 16 },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.3
  },
  button: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 20 }
};