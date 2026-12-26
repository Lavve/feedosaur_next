const REPOSITORY =
  /^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/)?([a-z\d](?:[a-z\d-]*[a-z\d])?)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/i

/** Accepts an address as well as "owner/name". Null = not on GitHub. */
export const parseRepository = (address: string) => {
  const [, owner, name] = REPOSITORY.exec(address.trim()) ?? []
  return owner && !/^\.+$/.test(name) ? `${owner}/${name}` : null
}

export const getRepositoryUrl = (repository: string) =>
  `https://github.com/${repository}`
