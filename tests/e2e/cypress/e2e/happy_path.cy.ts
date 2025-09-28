describe('Happy Path', () => {
  it('loads web app', () => {
    cy.visit('/')
    cy.contains('Multi-Tenant Collab Platform')
  })
})


