import {test} from 'node:test'
import assert from 'node:assert/strict'
import {localizeArtwork} from '../src/i18n.js'
import {accountGreeting,accountButtonsHTML,accountIdentityNote} from '../src/account-presentation.js'
import museum from '../src/museum.js'
import works from '../functions/builtin-artworks.json' with {type:'json'}
import pages from '../public/pages-en.js'
import stories from '../public/stories-en.js'

test('All built-in and museum works have an English display and keep their original identity',()=>{
  for (const art of [...works,...museum]){
    const en=localizeArtwork(art,'en')
    assert.equal(en.id,art.id)
    assert.equal(en.image,art.image)
    assert.equal(localizeArtwork(art,'tr'),art)
    assert.ok(en.title && en.description,art.id)
    for (const k of ['title','tag','description','question']) assert.doesNotMatch(en[k]||'',/[şğıİŞĞ]/u,art.id+' '+k)
  }
})
test('English account states retain escaping and guest access',()=>{
  assert.match(accountGreeting(null,'en'),/No account/)
  assert.match(accountIdentityNote({email:'test@example.org'},'en'),/Connected with Google/)
  assert.match(accountButtonsHTML({lang:'en',authConfigured:true}),/Connect with Google/)
  assert.match(accountButtonsHTML({user:{},lang:'en'}),/Sign out/)
  assert.match(accountButtonsHTML({user:{}}),/Hesabımdan çık/)
})
test('Shared pages and reading actions follow the selected language',()=>{
  assert.equal(pages['Gece Defterim'],'My Night Journal')
  assert.equal(pages['Arşiv'],'Archive')
  assert.equal(stories['+ Gizli Deftere al'],'+ Save to notebook')
})
