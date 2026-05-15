module.exports=(app)=>{
    app.all('/logout', (req, res)=>{
        if(req.session.user){
            req.session.destroy()
            res.redirect('/')
            res.end()
        }else{
            req.session.destroy()
            res.redirect('/')
            res.end()
        }
    })
}