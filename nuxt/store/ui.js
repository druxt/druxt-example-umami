// UI state for the demo layer.

export const state = () => ({
  // The sign-in dialog, open or closed. Not persisted: a reload closes it.
  signIn: false,
})

export const mutations = {
  setSignIn(state, value) {
    state.signIn = !!value
  },
}
