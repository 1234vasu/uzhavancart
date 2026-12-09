export const defaultSchemaOptions = {
  timestamps: true,
  toJSON: {
    virtuals: false,
    transform: (_doc, ret) => {
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};
