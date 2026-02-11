/**
 * Account extension logic
 * Button enabled: 1.5 months before May 31 (April 15 - May 31)
 * Academic year ends ~July 15, May 31 is 1.5 months before that
 */

function isExtensionWindowOpen() {
  const now = new Date();
  const year = now.getFullYear();
  const april15 = new Date(year, 3, 15);
  const may31 = new Date(year, 4, 31);
  return now >= april15 && now <= may31;
}

function getExtensionWindowStatus() {
  const open = isExtensionWindowOpen();
  const now = new Date();
  const year = now.getFullYear();
  return {
    open,
    startDate: new Date(year, 3, 15),
    endDate: new Date(year, 4, 31)
  };
}

module.exports = { isExtensionWindowOpen, getExtensionWindowStatus };
